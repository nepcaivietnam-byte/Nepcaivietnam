/* =========================================================
   QUÊN MẬT KHẨU (Supabase Auth, mã 6 số qua email)
   1. resetPasswordForEmail → Supabase gửi mail theo mẫu "Reset Password" (có {{ .Token }})
   2. verifyOtp({ type: 'recovery' }) → đúng mã thì khách được đăng nhập tạm
   3. updateUser({ password }) → đổi mật khẩu, vào thẳng tài khoản
   Thời hạn 1 phút: web đếm ngược và khoá ô nhập khi hết giờ.
   Supabase cũng chỉ cho gửi lại mã sau 60 giây cho cùng một email.
   ========================================================= */
const CODE_SECONDS = 60;      // thời gian nhập mã
const RESEND_SECONDS = 60;    // phải chờ bao lâu mới gửi lại được (khớp giới hạn của Supabase)
const MAX_WRONG = 5;          // sai quá số lần này thì phải xin mã mới

const $id = id => document.getElementById(id);
let email = '', sentAt = 0, tick = null, wrong = 0, expired = false;

const setMsg = (id, text, type = 'error') => { const m = $id(id); m.className = 'form-msg' + (text ? ' ' + type : ''); m.textContent = text ? t(text) : ''; };
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function showStep(n) {
  [1, 2, 3].forEach(i => { $id('step' + i).hidden = i !== n; });
  document.querySelectorAll('.fp-steps li').forEach(li => {
    const s = Number(li.dataset.step);
    li.classList.toggle('is-active', s === n);
    li.classList.toggle('is-done', s < n);
  });
  const focusEl = { 1: 'fpEmail', 2: 'fpCode', 3: 'newPw' }[n];
  setTimeout(() => $id(focusEl)?.focus(), 60);
}

// Lời báo lỗi dễ hiểu cho các lỗi Supabase hay gặp ở luồng này
function fpError(err) {
  const m = (err && (err.message || err.error_description)) || '';
  const wait = m.match(/after (\d+) seconds?/i);
  if (wait) return t('Vui lòng đợi') + ` ${wait[1]} ` + t('giây rồi gửi lại mã.');
  if (/email rate limit/i.test(m)) return 'Hệ thống đang gửi quá nhiều email, Nương vui lòng thử lại sau ít phút.';
  if (/expired|invalid|otp/i.test(m)) return 'Mã xác thực không đúng.';
  if (/different from the old/i.test(m)) return 'Mật khẩu mới phải khác mật khẩu cũ.';
  return viError(err);
}

/* ---------- Bước 1: gửi mã ---------- */
async function sendCode(btn) {
  btn.classList.add('loading'); btn.disabled = true;
  const { error } = await sb.auth.resetPasswordForEmail(email);
  btn.classList.remove('loading'); btn.disabled = false;
  if (error) return error;
  sentAt = Date.now(); wrong = 0; expired = false;
  $id('fpCode').value = ''; $id('fpCode').disabled = false; $id('verifyBtn').disabled = false;
  $id('fpTimer').classList.remove('expired', 'urgent');
  startTimer();
  return null;
}

$id('emailForm').addEventListener('submit', async e => {
  e.preventDefault();
  setMsg('emailMsg', '');
  const v = $id('fpEmail').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setMsg('emailMsg', 'Vui lòng nhập đúng địa chỉ Gmail.');
  email = v;
  const err = await sendCode($id('sendBtn'));
  if (err) return setMsg('emailMsg', fpError(err));
  $id('sentTo').textContent = email;
  setMsg('codeMsg', 'Nếu Gmail đã đăng ký, mã đã được gửi. Nương kiểm tra hộp thư nhé.', 'success');
  showStep(2);
});

/* ---------- Đồng hồ 1 phút + nút gửi lại ---------- */
function startTimer() {
  clearInterval(tick);
  const run = () => {
    const passed = Math.floor((Date.now() - sentAt) / 1000);
    const left = Math.max(0, CODE_SECONDS - passed);
    const resendLeft = Math.max(0, RESEND_SECONDS - passed);
    $id('fpCountdown').textContent = fmt(left);
    $id('fpBar').style.transform = `scaleX(${left / CODE_SECONDS})`;
    $id('fpTimer').classList.toggle('urgent', left > 0 && left <= 15);
    const rb = $id('resendBtn');
    rb.disabled = resendLeft > 0;
    rb.textContent = resendLeft > 0 ? `${t('Gửi lại mã')} (${resendLeft}s)` : t('Gửi lại mã');
    if (left === 0 && !expired) {
      expired = true;
      $id('fpTimer').classList.add('expired');
      $id('fpCode').disabled = true; $id('verifyBtn').disabled = true;
      setMsg('codeMsg', 'Mã đã hết hạn. Nương bấm "Gửi lại mã" để nhận mã mới.');
    }
    if (left === 0 && resendLeft === 0) clearInterval(tick);
  };
  run(); tick = setInterval(run, 1000);
}

$id('resendBtn').addEventListener('click', async e => {
  setMsg('codeMsg', '');
  const err = await sendCode(e.currentTarget);
  if (err) return setMsg('codeMsg', fpError(err));
  setMsg('codeMsg', 'Đã gửi mã mới. Mã cũ không còn dùng được.', 'success');
  $id('fpCode').focus();
});

$id('changeEmailBtn').addEventListener('click', () => {
  clearInterval(tick); setMsg('emailMsg', ''); setMsg('codeMsg', '');
  showStep(1);
});

/* ---------- Bước 2: kiểm tra mã ---------- */
$id('fpCode').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
  if (e.target.value.length === 6) $id('codeForm').requestSubmit();
});

$id('codeForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (expired) return setMsg('codeMsg', 'Mã đã hết hạn. Nương bấm "Gửi lại mã" để nhận mã mới.');
  const code = $id('fpCode').value.trim();
  if (!/^\d{6}$/.test(code)) return setMsg('codeMsg', 'Mã xác thực gồm 6 chữ số.');
  const btn = $id('verifyBtn');
  btn.classList.add('loading'); btn.disabled = true;
  const { error } = await sb.auth.verifyOtp({ email, token: code, type: 'recovery' });
  btn.classList.remove('loading'); btn.disabled = expired;
  if (error) {
    wrong++;
    $id('fpCode').select();
    if (wrong >= MAX_WRONG) {
      expired = true; $id('fpCode').disabled = true; btn.disabled = true;
      return setMsg('codeMsg', 'Nhập sai quá nhiều lần. Nương bấm "Gửi lại mã" để nhận mã mới.');
    }
    return setMsg('codeMsg', fpError(error));
  }
  clearInterval(tick);
  setMsg('codeMsg', '');
  showStep(3);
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

/* Điền sẵn email nếu đi từ trang đăng nhập */
const pre = new URLSearchParams(location.search).get('email');
if (pre) $id('fpEmail').value = pre;
