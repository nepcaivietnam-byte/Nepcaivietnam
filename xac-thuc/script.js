/* =========================================================
   XÁC THỰC EMAIL — khách bấm link trong mail sẽ về trang này.
   Supabase gắn kết quả lên địa chỉ:
   - thành công: #access_token=...&type=signup  (hoặc ?code=... nếu dùng PKCE)
   - lỗi:        #error=...&error_code=otp_expired&error_description=...
   ========================================================= */
document.getElementById('brandLogo').innerHTML =
  `<img src="/assets/images/brand/logo-wordmark-cream.png" alt="${escapeHtml(CFG.SITE.name)}" width="189" height="60">`;

const hashParams = new URLSearchParams((window.__AUTH_HASH || '').replace(/^#/, ''));
const queryParams = new URLSearchParams(window.__AUTH_QS || '');
const get = k => hashParams.get(k) || queryParams.get(k);

function show(id) {
  document.querySelectorAll('.verify-state').forEach(el => { el.hidden = el.id !== id; });
}

function showError(code, description) {
  const title = document.getElementById('errorTitle');
  const text = document.getElementById('errorText');
  if (code && code !== 'otp_expired' && code !== 'access_denied') {
    title.textContent = 'Không xác thực được tài khoản';
    text.textContent = 'Liên kết không hợp lệ' + (description ? ` (${description})` : '') + '. Nương nhập Gmail bên dưới để Nếp gửi lại email xác thực mới nhé.';
  }
  show('stateError');
}

async function showSuccess() {
  const p = await Auth.load().catch(() => null);
  if (p?.full_name) {
    document.getElementById('successText').textContent =
      `Chào ${p.full_name}, tài khoản của Nương đã được kích hoạt. Chào mừng Nương đến với Nếp Cài.`;
  }
  show('stateSuccess');
}

(async () => {
  const errorCode = get('error_code') || get('error');
  if (errorCode) return showError(errorCode, get('error_description'));

  const isLink = get('access_token') || get('code') || get('token_hash');
  // Link PKCE (?code=) hoặc token_hash: đổi lấy phiên đăng nhập
  if (get('code')) {
    const { error } = await sb.auth.exchangeCodeForSession(get('code'));
    if (error) return showError('invalid', viError(error));
  } else if (get('token_hash')) {
    const { error } = await sb.auth.verifyOtp({ token_hash: get('token_hash'), type: get('type') || 'signup' });
    if (error) return showError('otp_expired');
  }

  // Chờ thư viện Supabase đọc phiên từ link (#access_token) — tối đa ~4 giây
  let session = null;
  for (let i = 0; i < 20 && !session; i++) {
    ({ data: { session } } = await sb.auth.getSession());
    if (!session) await new Promise(r => setTimeout(r, 200));
  }
  if (session) return showSuccess();
  if (isLink) return showError('otp_expired');
  show('stateError');   // mở trang trực tiếp, không qua link: cho phép gửi lại email
})();

/* ---------- Gửi lại email xác thực ---------- */
document.getElementById('resendForm').addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('resendEmail').value.trim();
  const msg = document.getElementById('resendMsg');
  const btn = document.getElementById('resendBtn');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.className = 'form-msg error'; msg.textContent = 'Gmail không hợp lệ.'; return; }
  btn.classList.add('loading');
  const { error } = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: location.origin + '/xac-thuc/' } });
  btn.classList.remove('loading');
  if (error) { msg.className = 'form-msg error'; msg.textContent = viError(error); return; }
  msg.className = 'form-msg success';
  msg.textContent = 'Đã gửi! Nương mở Gmail (cả mục Thư rác/Quảng cáo) và bấm liên kết mới nhé.';
});
