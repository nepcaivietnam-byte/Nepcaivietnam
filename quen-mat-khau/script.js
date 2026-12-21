/* =========================================================
   QUÊN MẬT KHẨU (Supabase Auth, gửi link qua email)
   1. resetPasswordForEmail → Supabase gửi mail "Reset your password" có link
   2. Khách bấm link → quay về trang này với #access_token=...&type=recovery
      (link hỏng/hết hạn: #error_code=otp_expired)
   3. updateUser({ password }) → đổi mật khẩu, vào thẳng tài khoản
   Supabase chỉ cho gửi lại link sau 60 giây cho cùng một email.
   Link hết hạn theo cài đặt "Email OTP Expiration" của Supabase (mặc định 1 giờ).
   ========================================================= */
const RESEND_SECONDS = 60;

const $id = id => document.getElementById(id);
let email = '', sentAt = 0, tick = null;

const setMsg = (id, text, type = 'error') => { const m = $id(id); m.className = 'form-msg' + (text ? ' ' + type : ''); m.textContent = text ? t(text) : ''; };

function showStep(n) {
  [1, 2, 3].forEach(i => { $id('step' + i).hidden = i !== n; });
  document.querySelectorAll('.fp-steps li').forEach(li => {
    const s = Number(li.dataset.step);
    li.classList.toggle('is-active', s === n);
    li.classList.toggle('is-done', s < n);
  });
  const focusEl = { 1: 'fpEmail', 3: 'newPw' }[n];
  if (focusEl) setTimeout(() => $id(focusEl)?.focus(), 60);
}

// Lời báo lỗi dễ hiểu cho các lỗi Supabase hay gặp ở luồng này
function fpError(err) {
  const m = (err && (err.message || err.error_description)) || '';
  const wait = m.match(/after (\d+) seconds?/i);
  if (wait) return t('Vui lòng đợi') + ` ${wait[1]} ` + t('giây rồi gửi lại.');
  if (/email rate limit/i.test(m)) return 'Hệ thống đang gửi quá nhiều email, Nương vui lòng thử lại sau ít phút.';
  if (/different from the old/i.test(m)) return 'Mật khẩu mới phải khác mật khẩu cũ.';
  if (/session|jwt|not authenticated/i.test(m)) return 'Link đã hết hạn. Nương gửi lại link mới nhé.';
  return viError(err);
}

/* ---------- Bước 1: gửi link ---------- */
async function sendLink(btn) {
  btn.classList.add('loading'); btn.disabled = true;
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/quen-mat-khau/' });
  btn.classList.remove('loading'); btn.disabled = false;
  if (error) return error;
  sentAt = Date.now();
  startCooldown();
  return null;
}

$id('emailForm').addEventListener('submit', async e => {
  e.preventDefault();
  setMsg('emailMsg', '');
  const v = $id('fpEmail').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setMsg('emailMsg', 'Vui lòng nhập đúng địa chỉ Gmail.');
  email = v;
  const err = await sendLink($id('sendBtn'));
  if (err) return setMsg('emailMsg', fpError(err));
  $id('sentTo').textContent = email;
  setMsg('codeMsg', '');
  showStep(2);
});

/* ---------- Nút gửi lại (chờ 60 giây) ---------- */
function startCooldown() {
  clearInterval(tick);
  const run = () => {
    const left = Math.max(0, RESEND_SECONDS - Math.floor((Date.now() - sentAt) / 1000));
    const rb = $id('resendBtn');
    rb.disabled = left > 0;
    rb.textContent = left > 0 ? `${t('Gửi lại link')} (${left}s)` : t('Gửi lại link');
    if (!left) clearInterval(tick);
  };
  run(); tick = setInterval(run, 1000);
}

$id('resendBtn').addEventListener('click', async e => {
  setMsg('codeMsg', '');
  const err = await sendLink(e.currentTarget);
  if (err) return setMsg('codeMsg', fpError(err));
  setMsg('codeMsg', 'Đã gửi lại link mới. Nương dùng link trong thư mới nhất nhé.', 'success');
});

$id('changeEmailBtn').addEventListener('click', () => {
  clearInterval(tick); setMsg('emailMsg', ''); setMsg('codeMsg', '');
  showStep(1);
});

/* ---------- Bước 3: đặt mật khẩu mới ---------- */
document.querySelectorAll('.pw-toggle[data-for]').forEach(b => b.addEventListener('click', () => {
  const inp = $id(b.dataset.for); const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password'; b.textContent = t(show ? 'Ẩn' : 'Hiện');
}));

$id('pwForm').addEventListener('submit', async e => {
  e.preventDefault();
  const p1 = $id('newPw').value, p2 = $id('newPw2').value;
  if (p1.length < 6) return setMsg('pwMsg', 'Mật khẩu phải có ít nhất 6 ký tự.');
  if (p1 !== p2) return setMsg('pwMsg', 'Hai mật khẩu chưa khớp nhau.');
  const btn = $id('savePwBtn');
  btn.classList.add('loading'); btn.disabled = true;
  const { error } = await sb.auth.updateUser({ password: p1 });
  btn.classList.remove('loading'); btn.disabled = false;
  if (error) return setMsg('pwMsg', fpError(error));
  setMsg('pwMsg', 'Đổi mật khẩu thành công! Đang chuyển vào tài khoản…', 'success');
  const p = await Auth.load();
  setTimeout(() => location.replace(p?.role === 'admin' ? '/admin/' : '/customer/'), 900);
});

/* ---------- Mở trang: từ link trong email hay mở thường? ---------- */
(async () => {
  const hash = new URLSearchParams((window.__AUTH_HASH || '').replace(/^#/, ''));
  const qs = new URLSearchParams(window.__AUTH_QS || '');
  const get = k => hash.get(k) || qs.get(k);

  const pre = qs.get('email');
  if (pre) $id('fpEmail').value = pre;

  if (get('error_code') || get('error')) {
    showStep(1);
    return setMsg('emailMsg', 'Link đặt lại mật khẩu đã hết hạn hoặc đã được dùng. Nương nhập Gmail để nhận link mới nhé.');
  }

  const fromLink = get('type') === 'recovery' || get('access_token') || get('code') || get('token_hash');
  if (!fromLink) return;

  if (get('code')) {
    const { error } = await sb.auth.exchangeCodeForSession(get('code'));
    if (error) { showStep(1); return setMsg('emailMsg', 'Link đặt lại mật khẩu đã hết hạn hoặc đã được dùng. Nương nhập Gmail để nhận link mới nhé.'); }
  } else if (get('token_hash')) {
    const { error } = await sb.auth.verifyOtp({ token_hash: get('token_hash'), type: 'recovery' });
    if (error) { showStep(1); return setMsg('emailMsg', 'Link đặt lại mật khẩu đã hết hạn hoặc đã được dùng. Nương nhập Gmail để nhận link mới nhé.'); }
  }

  // Chờ thư viện Supabase đọc phiên từ link (#access_token) — tối đa ~4 giây
  let session = null;
  for (let i = 0; i < 20 && !session; i++) {
    ({ data: { session } } = await sb.auth.getSession());
    if (!session) await new Promise(r => setTimeout(r, 200));
  }
  if (!session) { showStep(1); return setMsg('emailMsg', 'Link đặt lại mật khẩu đã hết hạn hoặc đã được dùng. Nương nhập Gmail để nhận link mới nhé.'); }
  showStep(3);
})();
