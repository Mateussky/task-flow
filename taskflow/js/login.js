/* ===== LOGIN LOGIC ===== */

const emailInput   = document.getElementById('email');
const passwordInput = document.getElementById('password');
const btnLogin     = document.getElementById('btnLogin');
const btnText      = document.getElementById('btnText');
const btnSpinner   = document.getElementById('btnSpinner');
const errorMsg     = document.getElementById('errorMsg');
const togglePw     = document.getElementById('togglePw');
const rememberChk  = document.getElementById('remember');

/* Pre-fill remembered email */
const saved = localStorage.getItem('tf_remember_email');
if (saved) {
  emailInput.value = saved;
  rememberChk.checked = true;
}

/* Toggle password visibility */
togglePw.addEventListener('click', () => {
  const isText = passwordInput.type === 'text';
  passwordInput.type = isText ? 'password' : 'text';
  togglePw.querySelector('svg').innerHTML = isText
    ? '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'
    : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>';
});

/* Show error */
function showError(msg) {
  errorMsg.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;flex-shrink:0"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>${msg}`;
  errorMsg.style.display = 'flex';
  emailInput.classList.add('error');
  passwordInput.classList.add('error');
}

function clearError() {
  errorMsg.style.display = 'none';
  emailInput.classList.remove('error');
  passwordInput.classList.remove('error');
}

/* Input change clears error */
[emailInput, passwordInput].forEach(el => el.addEventListener('input', clearError));

/* Login handler */
function doLogin() {
  clearError();

  const email    = emailInput.value.trim();
  const password = passwordInput.value;

  /* Basic validation */
  if (!email) {
    showError('Informe seu e-mail.');
    emailInput.focus();
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('E-mail inválido.');
    emailInput.focus();
    return;
  }
  if (password.length < 6) {
    showError('A senha deve ter pelo menos 6 caracteres.');
    passwordInput.focus();
    return;
  }

  /* Loading state */
  btnLogin.disabled = true;
  btnText.style.display = 'none';
  btnSpinner.style.display = 'block';

  /* Simulate async auth (demo) */
  setTimeout(() => {
    /* Save remember preference */
    if (rememberChk.checked) {
      localStorage.setItem('tf_remember_email', email);
    } else {
      localStorage.removeItem('tf_remember_email');
    }

    /* Save logged-in user info for the app to use */
    const initials = email.split('@')[0].slice(0, 2).toUpperCase();
    sessionStorage.setItem('tf_user', JSON.stringify({ email, initials }));

    /* Redirect to the main app */
    window.location.href = 'index.html';
  }, 900);
}

btnLogin.addEventListener('click', doLogin);

/* Enter key submits */
[emailInput, passwordInput].forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') doLogin();
  });
});
