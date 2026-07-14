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

  const btn    = document.getElementById('btnLogin');
  const espera = document.getElementById('loginWait');
  document.getElementById('loginError').classList.add('d-none');

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  /* El backend gratuito (Render) se duerme tras 15 min sin uso: la primera
     petición lo despierta y puede tardar ~50 s. Si a los 3 s aún no responde,
     se avisa al usuario para que no crea que la página se colgó. */
  const aviso = setTimeout(() => espera.classList.remove('d-none'), 3000);

  btn.disabled  = true;
  btn.innerHTML = '<i class="bi bi-arrow-repeat me-2"></i>Ingresando...';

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
    mostrarError('No se pudo conectar con el servidor. Inténtalo de nuevo en un momento.');
    console.error(err);

  } finally {
    clearTimeout(aviso);
    espera.classList.add('d-none');
    btn.disabled  = false;
    btn.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i>Ingresar';
  }
});
