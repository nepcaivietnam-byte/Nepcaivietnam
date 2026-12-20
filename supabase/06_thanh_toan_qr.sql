-- =========================================================
-- 06 · THANH TOÁN QR QUA SEPAY
--   Luồng: khách chọn "Chuyển khoản QR" → place_order tạo đơn + mã NCxxxxxxxx (hết hạn sau 5 phút)
--   → khách quét QR chuyển khoản → SePay gọi Edge Function "sepay-webhook" → sepay_apply() đánh dấu đã thanh toán.
--   Đơn QR quá 5 phút chưa trả tiền: tự huỷ + trả hàng về kho (pg_cron mỗi phút).
--   Nếu tiền về trễ sau khi đơn đã huỷ: mở lại đơn nếu còn hàng, không thì gắn cờ "Cần hoàn tiền".
-- =========================================================

-- ---------- 1. Cột thanh toán trên đơn ----------
alter table public.orders add column if not exists pay_code       text;
alter table public.orders add column if not exists payment_status text not null default 'unpaid';
alter table public.orders add column if not exists paid_at        timestamptz;
alter table public.orders add column if not exists paid_amount    numeric;
alter table public.orders add column if not exists pay_expires_at timestamptz;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'orders_payment_status_chk') then
    alter table public.orders add constraint orders_payment_status_chk
      check (payment_status in ('unpaid', 'paid', 'refund_needed'));
  end if;
end $$;
create unique index if not exists orders_pay_code_key on public.orders (pay_code) where pay_code is not null;
create index if not exists orders_qr_unpaid_idx on public.orders (pay_expires_at)
  where payment_method = 'qr' and payment_status = 'unpaid' and status = 'pending';

-- orders không có policy UPDATE → khách không sửa trực tiếp được; mọi thay đổi đi qua hàm security definer bên dưới.

-- ---------- 2. Nhật ký giao dịch SePay (chống trùng, để đối soát) ----------
create table if not exists public.sepay_transactions (
  id               bigint primary key,          -- id giao dịch của SePay
  gateway          text,
  transaction_date text,
  account_number   text,
  code             text,
  content          text,
  transfer_type    text,
  transfer_amount  numeric,
  reference_code   text,
  order_id         bigint references public.orders(id) on delete set null,
  result           text,
  received_at      timestamptz not null default now()
);
alter table public.sepay_transactions enable row level security;
drop policy if exists sepay_tx_admin_select on public.sepay_transactions;
create policy sepay_tx_admin_select on public.sepay_transactions for select to authenticated using (public.is_admin());
revoke insert, update, delete on public.sepay_transactions from anon, authenticated;

-- ---------- 3. Trả hàng về kho cho 1 đơn (dùng nội bộ) ----------
create or replace function public._restock_order(p_order_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare r record;
begin
  for r in select product_id, sum(quantity) qty from public.purchases
           where order_id = p_order_id and product_id is not null group by product_id loop
    update public.products set stock = stock + r.qty where id = r.product_id;
  end loop;
end $$;

-- ---------- 4. Huỷ đơn QR quá hạn chưa thanh toán ----------
create or replace function public.cancel_expired_qr_orders(p_order_id bigint default null)
returns integer language plpgsql security definer set search_path = public as $$
declare o record; n integer := 0;
begin
  for o in select id from public.orders
           where payment_method = 'qr' and payment_status = 'unpaid' and status = 'pending'
             and pay_expires_at < now() and (p_order_id is null or id = p_order_id)
           for update skip locked loop
    perform public._restock_order(o.id);
    update public.orders set status = 'cancelled', updated_at = now(),
           note = trim(both ' ' from coalesce(note, '') || ' [Tự huỷ: quá 5 phút chưa thanh toán QR]')
     where id = o.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ---------- 5. Đặt hàng: hỗ trợ COD và QR ----------
create or replace function public.place_order(
  items jsonb, p_ship_type text default 'default', p_ship_name text default null, p_ship_phone text default null,
  p_ship_address text default null, p_note text default null, p_payment text default 'cod')
returns bigint language plpgsql security definer set search_path = public as $$
declare
  v_order_id bigint;
  v_total    numeric := 0;
  v_name     text;
  v_phone    text;
  v_address  text;
  v_code     text;
  c          public.customers;
  it         jsonb;
  p          public.products;
  q          integer;
  alphabet   constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if auth.uid() is null then
    raise exception 'Cần đăng nhập để đặt hàng';
  end if;
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Giỏ hàng trống';
  end if;
  if jsonb_array_length(items) > 50 then
    raise exception 'Đơn hàng có quá nhiều sản phẩm';
  end if;
  if p_payment is null or p_payment not in ('cod', 'qr') then
    raise exception 'Phương thức thanh toán không hợp lệ';
  end if;

  select * into c from public.customers where id = auth.uid();
  if not found then
    raise exception 'Không tìm thấy hồ sơ khách hàng';
  end if;

  if p_ship_type = 'default' then
    v_name := nullif(trim(c.full_name), '');
    v_phone := nullif(trim(c.phone), '');
    v_address := nullif(trim(c.address), '');
    if v_phone is null or v_address is null then
      raise exception 'Hồ sơ của bạn chưa có số điện thoại hoặc địa chỉ. Hãy chọn "Địa chỉ khác" hoặc cập nhật hồ sơ.';
    end if;
  elsif p_ship_type = 'other' then
    v_name := nullif(trim(p_ship_name), '');
    v_phone := nullif(trim(p_ship_phone), '');
    v_address := nullif(trim(p_ship_address), '');
    if v_name is null or v_phone is null or v_address is null then
      raise exception 'Vui lòng nhập đủ tên người nhận, số điện thoại và địa chỉ';
    end if;
  else
    raise exception 'Loại địa chỉ không hợp lệ';
  end if;

  if v_phone !~ '^[0-9+ .-]{8,15}$' then
    raise exception 'Số điện thoại không hợp lệ';
  end if;
  if length(coalesce(v_name, '')) > 100 or length(v_address) > 300 or length(coalesce(p_note, '')) > 500 then
    raise exception 'Thông tin giao hàng quá dài';
  end if;

  -- Mã thanh toán NC + 8 ký tự (bỏ O/0/I/1 cho dễ đọc), không trùng
  if p_payment = 'qr' then
    loop
      v_code := 'NC';
      for i in 1..8 loop
        v_code := v_code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
      end loop;
      exit when not exists (select 1 from public.orders where pay_code = v_code);
    end loop;
  end if;

  insert into public.orders (customer_id, total_amount, status, ship_type, ship_name, ship_phone, ship_address,
                             payment_method, note, pay_code, pay_expires_at)
  values (auth.uid(), 0, 'pending', p_ship_type, coalesce(v_name, c.email), v_phone, v_address,
          p_payment, nullif(trim(p_note), ''), v_code,
          case when p_payment = 'qr' then now() + interval '5 minutes' end)
  returning id into v_order_id;

  for it in select value from jsonb_array_elements(items) loop
    q := (it->>'quantity')::integer;
    if q is null or q <= 0 or q > 99 then
      raise exception 'Số lượng không hợp lệ';
    end if;

    select * into p from public.products where id = (it->>'product_id')::uuid for update;
    if not found then
      raise exception 'Sản phẩm không tồn tại';
    end if;
    if p.stock < q then
      raise exception 'Sản phẩm "%" không đủ hàng (còn %)', p.name, p.stock;
    end if;

    update public.products set stock = stock - q where id = p.id;
    insert into public.purchases (order_id, customer_id, product_id, product_name, quantity, unit_price)
    values (v_order_id, auth.uid(), p.id, p.name, q, p.price);
    v_total := v_total + p.price * q;
  end loop;

  update public.orders set total_amount = v_total where id = v_order_id;
  return v_order_id;
end $$;

-- ---------- 6. Khách xem trạng thái thanh toán của đơn mình (trang thanh toán hỏi mỗi 3 giây) ----------
drop function if exists public.order_payment_status(bigint);
create function public.order_payment_status(p_order_id bigint)
returns table (status text, payment_status text, pay_code text, pay_expires_at timestamptz,
               total_amount numeric, payment_method text, server_now timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.orders o where o.id = p_order_id
                 and (o.customer_id = auth.uid() or public.is_admin())) then
    raise exception 'Không tìm thấy đơn hàng';
  end if;
  perform public.cancel_expired_qr_orders(p_order_id);
  return query select o.status, o.payment_status, o.pay_code, o.pay_expires_at, o.total_amount, o.payment_method, now()
                 from public.orders o where o.id = p_order_id;
end $$;

-- ---------- 7. Nhận giao dịch từ SePay (chỉ Edge Function gọi, bằng service_role) ----------
create or replace function public.sepay_apply(payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_id     bigint := nullif(payload->>'id', '')::bigint;
  v_amount numeric := coalesce(nullif(payload->>'transferAmount', '')::numeric, 0);
  v_code   text;
  v_result text;
  o        public.orders;
  r        record;
  ok_stock boolean := true;
begin
  if v_id is null then
    return jsonb_build_object('result', 'invalid');
  end if;

  insert into public.sepay_transactions (id, gateway, transaction_date, account_number, code, content,
                                         transfer_type, transfer_amount, reference_code)
  values (v_id, payload->>'gateway', payload->>'transactionDate', payload->>'accountNumber', payload->>'code',
          payload->>'content', payload->>'transferType', v_amount, payload->>'referenceCode')
  on conflict (id) do nothing;
  if not found then
    return jsonb_build_object('result', 'duplicate');      -- SePay gửi lại cùng giao dịch
  end if;

  if coalesce(payload->>'transferType', '') <> 'in' then
    update public.sepay_transactions set result = 'ignored_out' where id = v_id;
    return jsonb_build_object('result', 'ignored_out');
  end if;

  v_code := upper(coalesce(nullif(payload->>'code', ''),
                           substring(upper(coalesce(payload->>'content', '')) from 'NC[A-Z0-9]{8}')));
  select * into o from public.orders where pay_code = v_code for update;
  if not found then
    update public.sepay_transactions set result = 'no_order' where id = v_id;
    return jsonb_build_object('result', 'no_order', 'code', v_code);
  end if;

  if o.payment_status = 'paid' then
    v_result := 'already_paid';
  elsif v_amount < o.total_amount then
    v_result := 'underpaid';                                  -- chuyển thiếu: không xác nhận, admin xử lý tay
    update public.orders set paid_amount = coalesce(paid_amount, 0) + v_amount, updated_at = now() where id = o.id;
  elsif o.status = 'cancelled' then
    -- Tiền về sau khi đơn đã tự huỷ: mở lại nếu còn đủ hàng
    for r in select pu.product_id, sum(pu.quantity) qty, max(pr.stock) stock
             from public.purchases pu join public.products pr on pr.id = pu.product_id
             where pu.order_id = o.id group by pu.product_id loop
      if r.stock < r.qty then ok_stock := false; end if;
    end loop;
    if ok_stock then
      for r in select product_id, sum(quantity) qty from public.purchases
               where order_id = o.id and product_id is not null group by product_id loop
        update public.products set stock = stock - r.qty where id = r.product_id;
      end loop;
      update public.orders set status = 'pending', payment_status = 'paid', paid_at = now(), paid_amount = v_amount,
             updated_at = now(), note = trim(both ' ' from coalesce(note, '') || ' [Mở lại: tiền về sau khi tự huỷ]')
       where id = o.id;
      v_result := 'paid_reopened';
    else
      update public.orders set payment_status = 'refund_needed', paid_at = now(), paid_amount = v_amount, updated_at = now()
       where id = o.id;
      v_result := 'refund_needed';
    end if;
  elsif o.status = 'returned' then
    update public.orders set payment_status = 'refund_needed', paid_at = now(), paid_amount = v_amount, updated_at = now()
     where id = o.id;
    v_result := 'refund_needed';
  else
    update public.orders set payment_status = 'paid', paid_at = now(), paid_amount = v_amount, updated_at = now()
     where id = o.id;
    v_result := 'paid';
  end if;

  update public.sepay_transactions set result = v_result, order_id = o.id where id = v_id;
  return jsonb_build_object('result', v_result, 'order_id', o.id);
end $$;

-- ---------- 8. Admin huỷ/hoàn đơn đã thanh toán QR → gắn cờ cần hoàn tiền ----------
create or replace function public.admin_set_order_status(p_order_id bigint, p_status text)
returns public.orders language plpgsql security definer set search_path = public as $$
declare
  o  public.orders;
  r  record;
  was_active boolean;
  now_active boolean;
begin
  if not public.is_admin() then raise exception 'Forbidden'; end if;
  if p_status not in ('pending', 'confirmed', 'shipping', 'delivered', 'cancelled', 'returned') then
    raise exception 'Trạng thái không hợp lệ';
  end if;

  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'Không tìm thấy đơn hàng'; end if;
  if o.status = p_status then return o; end if;

  was_active := o.status not in ('cancelled', 'returned');
  now_active := p_status not in ('cancelled', 'returned');

  if was_active and not now_active then
    perform public._restock_order(p_order_id);
  elsif not was_active and now_active then
    for r in select pu.product_id, sum(pu.quantity) qty, max(pr.stock) stock, max(pr.name) pname
             from public.purchases pu join public.products pr on pr.id = pu.product_id
             where pu.order_id = p_order_id group by pu.product_id loop
      if r.stock < r.qty then
        raise exception 'Không đủ hàng để mở lại đơn: "%" còn %', r.pname, r.stock;
      end if;
      update public.products set stock = stock - r.qty where id = r.product_id;
    end loop;
  end if;

  update public.orders
     set status         = p_status,
         confirmed_at   = case when p_status in ('confirmed', 'shipping', 'delivered') then coalesce(confirmed_at, now()) else confirmed_at end,
         shipped_at     = case when p_status in ('shipping', 'delivered') then coalesce(shipped_at, now()) else shipped_at end,
         completed_at   = case when p_status = 'delivered' then now() else null end,
         -- đơn QR mở lại thủ công thì không tự huỷ nữa
         pay_expires_at = case when now_active and not was_active then null else pay_expires_at end,
         payment_status = case
                            when not now_active and payment_status = 'paid' then 'refund_needed'
                            when now_active and payment_status = 'refund_needed' then 'paid'
                            else payment_status end,
         updated_at     = now()
   where id = p_order_id
  returning * into o;
  return o;
end $$;

-- ---------- 9. Quyền gọi hàm ----------
revoke all on function public._restock_order(bigint) from public, anon, authenticated;
revoke all on function public.cancel_expired_qr_orders(bigint) from public, anon, authenticated;
revoke all on function public.sepay_apply(jsonb) from public, anon, authenticated;
grant execute on function public.sepay_apply(jsonb) to service_role;
grant execute on function public.cancel_expired_qr_orders(bigint) to service_role;
revoke all on function public.order_payment_status(bigint) from public, anon;
grant execute on function public.order_payment_status(bigint) to authenticated;
grant execute on function public.place_order(jsonb, text, text, text, text, text, text) to authenticated;

-- ---------- 10. Lịch tự huỷ mỗi phút ----------
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'nepcai-huy-don-qr';
select cron.schedule('nepcai-huy-don-qr', '* * * * *', 'select public.cancel_expired_qr_orders()');
