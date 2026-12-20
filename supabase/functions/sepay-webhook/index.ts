// =========================================================
// Edge Function: sepay-webhook
// SePay gọi URL này mỗi khi tài khoản nhận tiền.
//   URL: https://<project>.supabase.co/functions/v1/sepay-webhook
//   Header SePay gửi: Authorization: Apikey <SEPAY_API_KEY>
// Khoá SEPAY_API_KEY lưu ở Supabase → Edge Functions → Secrets (không đặt trong code).
// Deploy với verify_jwt = false (SePay không có JWT của Supabase; xác thực bằng API key ở dưới).
// =========================================================
import { createClient } from "jsr:@supabase/supabase-js@2";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

// So sánh chuỗi thời gian hằng (tránh dò khoá qua thời gian phản hồi)
function safeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ success: false, message: "Method not allowed" }, 405);

  const expected = Deno.env.get("SEPAY_API_KEY") ?? "";
  const auth = req.headers.get("authorization") ?? "";
  const got = auth.replace(/^apikey\s+/i, "").trim();
  if (!expected || !safeEqual(got, expected)) return json({ success: false, message: "Unauthorized" }, 401);

  let payload: Record<string, unknown>;
  try { payload = await req.json(); } catch { return json({ success: false, message: "Invalid JSON" }, 400); }
  if (!payload || typeof payload !== "object" || payload.id == null) return json({ success: false, message: "Missing id" }, 400);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const { data, error } = await sb.rpc("sepay_apply", { payload });
  if (error) {
    console.error("sepay_apply error", error);
    return json({ success: false, message: "DB error" }, 500);   // SePay sẽ gửi lại
  }
  console.log("sepay", payload.id, data);
  return json({ success: true, result: data });
});
