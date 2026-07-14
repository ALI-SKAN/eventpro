/* ============================================================
   EventPro – login.js
   Autenticación real contra el backend Spring Security (JWT)
   ============================================================ */

/* La URL base se define en config.js (local vs. producción). */
const AUTH_API = API_BASE + '/auth/login';

/* ── Mostrar / ocultar contraseña ── */
document.querySelector('.toggle-pw').addEventListener('click', () => {
  const pw   = document.getElementById('password');
  const icon = document.getElementById('toggleIcon');
  const isHidden = pw.type === 'password';
  pw.type        = isHidden ? 'text' : 'password';
  icon.className = isHidden ? 'bi bi-eye-slash-fill' : 'bi bi-eye-fill';
});

/* ── Mostrar error de login ── */
function mostrarError(msg) {
  const box = document.getElementById('loginError');
  document.getElementById('loginErrorMsg').textContent = msg;
  box.classList.remove('d-none');
}

/* ── Envío del formulario: pide el token JWT al backend ── */
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  document.getElementById('loginError').classList.add('d-none');

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  try {
    const res = await fetch(AUTH_API, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      mostrarError('Usuario o contraseña incorrectos.');
      return;
    }

    const data = await res.json();

    // Se guarda el token JWT: se enviará en cada petición a la API protegida.
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    localStorage.setItem('rol', data.rol);

    window.location.href = 'index.html';

  } catch (err) {
    mostrarError('No se pudo conectar con el servidor. ¿Está encendido el backend?');
    console.error(err);
  }
});
