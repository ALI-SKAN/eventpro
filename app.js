/* ============================================================
   EventPro – app.js
   Integración con backend Spring Boot (REST API en :8080)
   ============================================================ */

/* La URL base se define en config.js (local vs. producción). */
const API       = API_BASE + '/eventos';
const API_USERS = API_BASE + '/usuarios';

/* ============================================================
   SEGURIDAD – JWT (Spring Security)
   ============================================================ */

/* Protege la página: si no hay token, vuelve al login. */
function requireAuth() {
  if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
  }
}
requireAuth();

/* Cabeceras con el token JWT para las peticiones a la API protegida. */
function authHeaders(extra = {}) {
  const token = localStorage.getItem('token');
  return token ? { ...extra, 'Authorization': 'Bearer ' + token } : extra;
}

/* Si el token expira o es inválido (401/403), cierra la sesión. */
function checkAuth(res) {
  if (res.status === 401 || res.status === 403) {
    logout();
    throw new Error('Sesión expirada. Vuelve a iniciar sesión.');
  }
  return res;
}

/* Cierra la sesión y regresa al login. */
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  localStorage.removeItem('rol');
  window.location.href = 'login.html';
}

/* ── Metadatos de categorías (solo UI, no van al backend) ── */
const CAT_META = {
  'Conferencia': { icon: 'bi-mic-fill',             bg: '#ebf3fb', color: '#4a6fa5' },
  'Concierto':   { icon: 'bi-music-note-beamed',    bg: '#fef0e7', color: '#e67e22' },
  'Taller':      { icon: 'bi-tools',                bg: '#eafaf1', color: '#27ae60' },
  'Feria':       { icon: 'bi-shop',                 bg: '#f5eef8', color: '#8e44ad' },
  'Seminario':   { icon: 'bi-journal-bookmark-fill',bg: '#fdf2f8', color: '#c0392b' },
  'Networking':  { icon: 'bi-people-fill',          bg: '#e8f8fd', color: '#1abc9c' },
  'Otro':        { icon: 'bi-star-fill',            bg: '#fff3cd', color: '#f39c12' },
};

/* ── Estado global ── */
let DB         = [];   // caché local de eventos cargados desde la API
let editingId  = null;
let deletingId = null;
let viewingId  = null;   // evento abierto en el modal de detalle (para imprimir)
let viewMode   = 'table';
let calY = 2026, calM = 3;

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DAYS   = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];

/* ============================================================
   API – llamadas al backend Spring Boot
   ============================================================ */

async function apiGet(path = '') {
  const res = checkAuth(await fetch(API + path, { headers: authHeaders() }));
  if (!res.ok) throw new Error('Error al obtener datos: ' + res.status);
  return res.json();
}

/* Extrae los mensajes de error de validación que devuelve Spring (HTTP 400).
   El backend responde: { mensaje, errores: { campo: "mensaje", ... } } */
async function leerErrorValidacion(res, fallback) {
  try {
    const data = await res.json();
    if (data && data.errores) {
      return Object.values(data.errores).join('. ');
    }
    if (data && data.mensaje) return data.mensaje;
  } catch (_) { /* respuesta sin cuerpo JSON */ }
  return fallback + ' (HTTP ' + res.status + ')';
}

async function apiPost(body) {
  const res = checkAuth(await fetch(API, {
    method:  'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body:    JSON.stringify(body),
  }));
  if (!res.ok) throw new Error(await leerErrorValidacion(res, 'Error al crear evento'));
  return res.json();
}

async function apiPut(id, body) {
  const res = checkAuth(await fetch(API + '/' + id, {
    method:  'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body:    JSON.stringify(body),
  }));
  if (!res.ok) throw new Error(await leerErrorValidacion(res, 'Error al actualizar evento'));
  return res.json();
}

async function apiDelete(id) {
  const res = checkAuth(await fetch(API + '/' + id, {
    method: 'DELETE',
    headers: authHeaders(),
  }));
  if (!res.ok) throw new Error('Error al eliminar evento: ' + res.status);
}

/* Carga todos los eventos desde el backend y refresca la UI */
async function loadEvents() {
  try {
    DB = await apiGet();
    refresh();
  } catch (e) {
    toast('No se pudo conectar con el servidor Spring Boot.', 'error');
    console.error(e);
  }
}

/* Carga las estadísticas desde el backend y actualiza las tarjetas */
async function loadStats() {
  try {
    const stats = await apiGet('/estadisticas');
    const el = id => document.getElementById(id);
    if (el('stat-total'))      el('stat-total').textContent      = stats.totalEventos;
    if (el('stat-asistentes')) el('stat-asistentes').textContent = stats.totalAsistentes.toLocaleString();
    if (el('stat-ventas'))     el('stat-ventas').textContent     = 'S/ ' + stats.ventasTotales.toLocaleString();
    if (el('stat-pending'))    el('stat-pending').textContent    = stats.eventosPendientes;
  } catch (e) {
    console.error('Error al cargar estadísticas:', e);
  }
}

/* ============================================================
   NAVEGACIÓN
   ============================================================ */
function showView(v) {
  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  document.getElementById('view-' + v).classList.add('active');

  document.querySelectorAll('.navbar-ep .nav-link').forEach(el => el.classList.remove('active'));
  const idx = { dashboard: 0, eventos: 1, calendario: 2, reportes: 3, usuarios: 4 }[v];
  if (idx !== undefined) document.querySelectorAll('.navbar-ep .nav-link')[idx].classList.add('active');

  if (v === 'calendario') { renderFullCal(); renderMonthList(); }
  if (v === 'reportes')   renderReportes();
  if (v === 'eventos')    renderEvTable();
  if (v === 'usuarios')   loadUsuarios();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function renderDashTable() {
  document.getElementById('dash-tbody').innerHTML =
    DB.slice(0, 7).map(ev => `
      <tr>
        <td>
          <div class="ev-name">
            <div class="ev-avatar" style="background:${meta(ev.cat,'bg')};color:${meta(ev.cat,'color')};">
              <i class="bi ${meta(ev.cat,'icon')}"></i>
            </div>
            ${ev.title}
          </div>
        </td>
        <td>${fmtDate(ev.date)}</td>
        <td>${ev.loc.split(',')[0]}</td>
        <td><span class="badge-ep badge-${ev.status.toLowerCase()}">${ev.status}</span></td>
        <td>
          <div class="d-flex gap-1">
            <button class="btn-act btn-edit2" onclick="editEv(${ev.id})" title="Editar"><i class="bi bi-pencil"></i></button>
            <button class="btn-act btn-del2"  onclick="deleteEv(${ev.id})" title="Eliminar"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      </tr>`).join('');
}

function renderUpcoming() {
  const now  = new Date();
  const list = DB
    .filter(e => new Date(e.date) >= now)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);

  document.getElementById('upcoming-list').innerHTML =
    list.map(ev => `
      <div class="up-item" onclick="viewEv(${ev.id})">
        <div class="ev-avatar" style="background:${meta(ev.cat,'bg')};color:${meta(ev.cat,'color')};width:34px;height:34px;font-size:14px;">
          <i class="bi ${meta(ev.cat,'icon')}"></i>
        </div>
        <div class="up-item-info">
          <div class="up-item-title">${ev.title}</div>
          <div class="up-item-date">${fmtDate(ev.date)} · ${fmtTime(ev.date)}</div>
        </div>
      </div>`).join('');
}

/* ============================================================
   TABLA / GRID DE EVENTOS
   ============================================================ */
function renderEvTable(list) {
  list = list || DB;

  document.getElementById('evs-tbody').innerHTML = list.map(ev => {
    const pct    = ev.cap > 0 ? Math.round(ev.att / ev.cap * 100) : 0;
    const barCol = pct >= 90 ? '#e74c3c' : 'var(--secondary)';
    return `
      <tr>
        <td><input type="checkbox" class="form-check-input row-chk"></td>
        <td>
          <div class="ev-name">
            <div class="ev-avatar" style="background:${meta(ev.cat,'bg')};color:${meta(ev.cat,'color')};">
              <i class="bi ${meta(ev.cat,'icon')}"></i>
            </div>
            <div>
              <div>${ev.title}</div>
              <div class="ev-sub">${(ev.desc || '').substring(0, 40)}…</div>
            </div>
          </div>
        </td>
        <td><span style="font-size:.8rem;font-weight:600;color:${meta(ev.cat,'color')}">${ev.cat}</span></td>
        <td>
          <div style="font-weight:500;">${fmtDate(ev.date)}</div>
          <div class="ev-sub">${fmtTime(ev.date)}</div>
        </td>
        <td>${ev.loc}</td>
        <td>
          <div style="font-weight:600;">${ev.att}/${ev.cap}</div>
          <div class="prog"><div class="prog-bar" style="width:${pct}%;background:${barCol};"></div></div>
        </td>
        <td><span class="badge-ep badge-${ev.status.toLowerCase()}">${ev.status}</span></td>
        <td>
          <div class="d-flex gap-1">
            <button class="btn-act btn-view2" onclick="viewEv(${ev.id})"   title="Ver detalle"><i class="bi bi-eye"></i></button>
            <button class="btn-act btn-edit2" onclick="editEv(${ev.id})"   title="Editar"><i class="bi bi-pencil"></i></button>
            <button class="btn-act btn-del2"  onclick="deleteEv(${ev.id})" title="Eliminar"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      </tr>`;
  }).join('');

  document.getElementById('evs-grid').innerHTML = list.map(ev => `
    <div class="col-12 col-sm-6 col-xl-4">
      <div class="ev-grid-card">
        <div class="d-flex justify-content-between align-items-start mb-3">
          <div class="ev-avatar" style="background:${meta(ev.cat,'bg')};color:${meta(ev.cat,'color')};width:42px;height:42px;">
            <i class="bi ${meta(ev.cat,'icon')}"></i>
          </div>
          <span class="badge-ep badge-${ev.status.toLowerCase()}">${ev.status}</span>
        </div>
        <h6 style="font-weight:700;color:var(--primary);margin-bottom:.3rem;">${ev.title}</h6>
        <p style="font-size:.8rem;color:var(--muted);margin-bottom:.75rem;">${(ev.desc || '').substring(0, 65)}…</p>
        <div style="font-size:.78rem;color:var(--muted);margin-bottom:.6rem;">
          <i class="bi bi-calendar3 me-1"></i>${fmtDate(ev.date)}
          <span class="ms-2"><i class="bi bi-geo-alt me-1"></i>${ev.loc.split(',')[0]}</span>
        </div>
        <div class="d-flex justify-content-between align-items-center">
          <span style="font-size:.78rem;font-weight:600;color:${meta(ev.cat,'color')}">${ev.cat}</span>
          <div class="d-flex gap-1">
            <button class="btn-act btn-view2" style="width:27px;height:27px;font-size:12px;" onclick="viewEv(${ev.id})"><i class="bi bi-eye"></i></button>
            <button class="btn-act btn-edit2" style="width:27px;height:27px;font-size:12px;" onclick="editEv(${ev.id})"><i class="bi bi-pencil"></i></button>
            <button class="btn-act btn-del2"  style="width:27px;height:27px;font-size:12px;" onclick="deleteEv(${ev.id})"><i class="bi bi-trash"></i></button>
          </div>
        </div>
      </div>
    </div>`).join('');

  document.getElementById('pg-info').textContent =
    `Mostrando 1–${list.length} de ${list.length} eventos`;
}

/* ============================================================
   FILTRO (client-side sobre el caché DB)
   ============================================================ */
function filterEvs() {
  const q  = document.getElementById('s-search').value.toLowerCase();
  const st = document.getElementById('s-status').value;
  const ct = document.getElementById('s-cat').value;

  const filtered = DB.filter(e =>
    (!q  || e.title.toLowerCase().includes(q) || e.loc.toLowerCase().includes(q)) &&
    (!st || e.status === st) &&
    (!ct || e.cat === ct)
  );
  renderEvTable(filtered);
}

function setViewMode(mode) {
  viewMode = mode;
  document.getElementById('tbl-view').style.display  = mode === 'table' ? 'block' : 'none';
  document.getElementById('grid-view').style.display = mode === 'grid'  ? 'block' : 'none';
}

function toggleAll(cb) {
  document.querySelectorAll('.row-chk').forEach(el => el.checked = cb.checked);
}

/* ============================================================
   MODAL – CREAR / EDITAR
   ============================================================ */
function openCreate() {
  editingId = null;
  document.getElementById('ev-modal-title').innerHTML =
    '<i class="bi bi-calendar-plus me-2"></i>Crear Nuevo Evento';
  clearForm();
  setDia(1);          // por defecto: mañana a las 09:00 (el usuario puede cambiarlo)
  new bootstrap.Modal(document.getElementById('evModal')).show();
}

function editEv(id) {
  const ev = DB.find(e => e.id === id);
  if (!ev) return;
  editingId = id;
  document.getElementById('ev-modal-title').innerHTML =
    '<i class="bi bi-pencil me-2"></i>Editar Evento';
  clearForm();
  document.getElementById('fTitle').value  = ev.title;
  document.getElementById('fCat').value    = ev.cat;
  document.getElementById('fDay').value    = (ev.date || '').slice(0, 10);   // YYYY-MM-DD
  document.getElementById('fTime').value   = (ev.date || '').slice(11, 16);  // HH:mm
  document.getElementById('fLoc').value    = ev.loc;
  document.getElementById('fCap').value    = ev.cap;
  document.getElementById('fAtt').value    = ev.att;
  document.getElementById('fPrice').value  = ev.price;
  document.getElementById('fStatus').value = ev.status;
  document.getElementById('fDesc').value   = ev.desc || '';
  previewFecha();
  new bootstrap.Modal(document.getElementById('evModal')).show();
}

function clearForm() {
  document.getElementById('evForm').reset();
  ['fTitle', 'fCat', 'fDay', 'fLoc', 'fCap'].forEach(id => {
    document.getElementById(id).classList.remove('err');
  });
  document.querySelectorAll('.invalid-msg').forEach(el => el.classList.remove('show'));
  document.getElementById('fTime').value = '09:00';
  previewFecha();
}

/* ── Atajos de fecha y hora ──────────────────────────────────
   El backend espera "YYYY-MM-DDTHH:mm", pero el usuario solo
   elige día y hora por separado; aquí se arma ese formato.     */

/* Pone la fecha a hoy + n días (0 = hoy, 1 = mañana, ...). */
function setDia(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  document.getElementById('fDay').value = toInputDate(d);
  if (!document.getElementById('fTime').value) {
    document.getElementById('fTime').value = '09:00';
  }
  previewFecha();
}

function setHora(hhmm) {
  document.getElementById('fTime').value = hhmm;
  previewFecha();
}

/* Date → "YYYY-MM-DD" en hora local (no usar toISOString: corre la zona horaria). */
function toInputDate(d) {
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/* Une los dos campos en el formato que espera Spring Boot. */
function fechaDelForm() {
  const dia  = document.getElementById('fDay').value;
  const hora = document.getElementById('fTime').value || '09:00';
  return dia ? `${dia}T${hora}` : '';
}

/* Muestra la fecha elegida en lenguaje natural para confirmar. */
function previewFecha() {
  const box = document.getElementById('date-preview');
  if (!box) return;
  const txt = box.querySelector('span');
  const val = fechaDelForm();

  if (!val) {
    box.classList.remove('ok');
    txt.textContent = 'Elige una fecha y una hora arriba.';
    return;
  }

  const d = new Date(val);
  let legible = d.toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  legible = legible.charAt(0).toUpperCase() + legible.slice(1);   // "sábado…" → "Sábado…"

  box.classList.add('ok');
  txt.textContent = `${legible} a las ${document.getElementById('fTime').value || '09:00'} h`;
}

function validate() {
  let ok = true;
  const cap = parseInt(document.getElementById('fCap').value) || 0;
  const rules = [
    { id: 'fTitle', err: 'err-title', test: v => v.trim() !== '' },
    { id: 'fCat',   err: 'err-cat',   test: v => v !== '' },
    { id: 'fDay',   err: 'err-date',  test: v => v !== '' },
    { id: 'fLoc',   err: 'err-loc',   test: v => v.trim() !== '' },
    { id: 'fCap',   err: 'err-cap',   test: v => !isNaN(v) && parseInt(v) >= 1 },
    { id: 'fAtt',   err: 'err-att',   test: v => (v === '' || (!isNaN(v) && parseInt(v) >= 0 && parseInt(v) <= cap)) },
  ];
  rules.forEach(r => {
    const el  = document.getElementById(r.id);
    const msg = document.getElementById(r.err);
    if (!r.test(el.value)) {
      el.classList.add('err'); msg.classList.add('show'); ok = false;
    } else {
      el.classList.remove('err'); msg.classList.remove('show');
    }
  });
  return ok;
}

/* Guarda (POST o PUT) contra la API de Spring Boot */
async function saveEv() {
  if (!validate()) { toast('Completa los campos requeridos.', 'error'); return; }

  const data = {
    title:  document.getElementById('fTitle').value.trim(),
    cat:    document.getElementById('fCat').value,
    date:   fechaDelForm(),
    loc:    document.getElementById('fLoc').value.trim(),
    cap:    parseInt(document.getElementById('fCap').value),
    att:    parseInt(document.getElementById('fAtt').value) || 0,
    price:  parseFloat(document.getElementById('fPrice').value) || 0,
    status: document.getElementById('fStatus').value,
    desc:   document.getElementById('fDesc').value.trim() || 'Sin descripción.',
  };

  try {
    if (editingId) {
      await apiPut(editingId, data);
      toast('Evento actualizado correctamente.', 'success');
    } else {
      await apiPost(data);
      toast('Evento creado exitosamente.', 'success');
    }
    bootstrap.Modal.getInstance(document.getElementById('evModal')).hide();
    await loadEvents();
  } catch (e) {
    toast(e.message || 'Error al guardar. Verifica que el servidor esté activo.', 'error');
    console.error(e);
  }
}

/* ============================================================
   VER DETALLE
   ============================================================ */
function viewEv(id) {
  const ev = DB.find(e => e.id === id);
  if (!ev) return;
  viewingId = id;                                   // se usa al imprimir la ficha
  const pct = ev.cap > 0 ? Math.round(ev.att / ev.cap * 100) : 0;
  const c   = meta(ev.cat, 'color');
  const bg  = meta(ev.cat, 'bg');
  const ic  = meta(ev.cat, 'icon');

  document.getElementById('view-body').innerHTML = `
    <div style="background:var(--primary);padding:2rem;text-align:center;color:#fff;">
      <div style="width:68px;height:68px;background:${bg};border-radius:16px;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;font-size:26px;color:${c};">
        <i class="bi ${ic}"></i>
      </div>
      <h4 style="font-weight:700;margin-bottom:.5rem;">${ev.title}</h4>
      <span class="badge-ep badge-${ev.status.toLowerCase()}">${ev.status}</span>
    </div>
    <div style="padding:1.5rem;">
      <div class="row g-3">
        <div class="col-6">
          <div style="background:var(--bg-light);border-radius:10px;padding:1rem;text-align:center;">
            <div style="font-size:.72rem;color:var(--muted);font-weight:600;text-transform:uppercase;margin-bottom:.3rem;"><i class="bi bi-calendar3 me-1"></i>Fecha</div>
            <div style="font-weight:700;color:var(--primary);">${fmtDate(ev.date)}</div>
            <div style="font-size:.8rem;color:var(--muted);">${fmtTime(ev.date)}</div>
          </div>
        </div>
        <div class="col-6">
          <div style="background:var(--bg-light);border-radius:10px;padding:1rem;text-align:center;">
            <div style="font-size:.72rem;color:var(--muted);font-weight:600;text-transform:uppercase;margin-bottom:.3rem;"><i class="bi bi-tag me-1"></i>Categoría</div>
            <div style="font-weight:700;color:${c};">${ev.cat}</div>
          </div>
        </div>
        <div class="col-12">
          <div style="background:var(--bg-light);border-radius:10px;padding:1rem;">
            <div style="font-size:.72rem;color:var(--muted);font-weight:600;text-transform:uppercase;margin-bottom:.3rem;"><i class="bi bi-geo-alt me-1"></i>Ubicación</div>
            <div style="font-weight:600;color:var(--primary);">${ev.loc}</div>
          </div>
        </div>
        <div class="col-12">
          <div style="background:var(--bg-light);border-radius:10px;padding:1rem;">
            <div class="d-flex justify-content-between mb-2">
              <span style="font-size:.72rem;color:var(--muted);font-weight:600;text-transform:uppercase;"><i class="bi bi-people me-1"></i>Asistentes</span>
              <span style="font-weight:700;color:var(--primary);">${ev.att}/${ev.cap} (${pct}%)</span>
            </div>
            <div class="prog" style="height:8px;">
              <div class="prog-bar" style="width:${pct}%;background:${pct >= 90 ? '#e74c3c' : c};"></div>
            </div>
          </div>
        </div>
        <div class="col-6">
          <div style="background:var(--bg-light);border-radius:10px;padding:1rem;text-align:center;">
            <div style="font-size:.72rem;color:var(--muted);font-weight:600;text-transform:uppercase;margin-bottom:.3rem;"><i class="bi bi-currency-dollar me-1"></i>Precio</div>
            <div style="font-weight:700;color:#27ae60;font-size:1.1rem;">${ev.price > 0 ? 'S/ ' + ev.price : 'Gratis'}</div>
          </div>
        </div>
        <div class="col-6">
          <div style="background:var(--bg-light);border-radius:10px;padding:1rem;text-align:center;">
            <div style="font-size:.72rem;color:var(--muted);font-weight:600;text-transform:uppercase;margin-bottom:.3rem;"><i class="bi bi-graph-up me-1"></i>Ingresos Est.</div>
            <div style="font-weight:700;color:var(--primary);font-size:1.1rem;">S/ ${(ev.price * ev.att).toLocaleString()}</div>
          </div>
        </div>
        <div class="col-12">
          <div style="background:var(--bg-light);border-radius:10px;padding:1rem;">
            <div style="font-size:.72rem;color:var(--muted);font-weight:600;text-transform:uppercase;margin-bottom:.4rem;"><i class="bi bi-file-text me-1"></i>Descripción</div>
            <p style="margin:0;color:var(--primary);font-size:.88rem;line-height:1.7;">${ev.desc || '—'}</p>
          </div>
        </div>
      </div>
    </div>`;
  new bootstrap.Modal(document.getElementById('viewModal')).show();
}

/* ============================================================
   IMPRIMIR FICHA DEL EVENTO
   Abre una ventana aparte con una hoja A4 lista para imprimir
   o guardar como PDF (el navegador ofrece "Guardar como PDF").
   ============================================================ */
function printEv(id) {
  const ev = DB.find(e => e.id === (id ?? viewingId));
  if (!ev) { toast('No se encontró el evento a imprimir.', 'error'); return; }

  const pct      = ev.cap > 0 ? Math.round(ev.att / ev.cap * 100) : 0;
  const libres   = Math.max(0, ev.cap - ev.att);
  const ingresos = (ev.price || 0) * (ev.att || 0);
  const c        = meta(ev.cat, 'color');
  const usuario  = localStorage.getItem('username') || 'usuario';
  const folio    = 'EVT-' + String(ev.id).padStart(5, '0');

  const emitido = new Date().toLocaleString('es-PE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  let fechaLarga = new Date(ev.date).toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  fechaLarga = fechaLarga.charAt(0).toUpperCase() + fechaLarga.slice(1);

  const colorEstado = {
    'Activo':     '#27ae60',
    'Pendiente':  '#e67e22',
    'Finalizado': '#8a9bb0',
  }[ev.status] || '#4a6fa5';

  const html = `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Ficha del Evento – ${ev.title}</title>
<style>
  @page { size: A4; margin: 14mm; }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    color: #2d3748;
    font-size: 12px;
    line-height: 1.5;
    -webkit-print-color-adjust: exact;   /* conserva los colores al imprimir */
    print-color-adjust: exact;
  }

  .hoja { max-width: 190mm; margin: 0 auto; }

  /* ── Cabecera de marca ── */
  .cab {
    display: flex; justify-content: space-between; align-items: center;
    background: #1a2b4a; color: #fff;
    padding: 18px 22px;
    border-radius: 10px 10px 0 0;
  }
  .marca      { font-size: 19px; font-weight: 700; letter-spacing: .3px; }
  .marca span { color: #6c9bd2; }
  .marca-sub  { font-size: 10px; color: rgba(255,255,255,.65); margin-top: 2px;
                text-transform: uppercase; letter-spacing: 1.4px; }
  .folio      { text-align: right; font-size: 10px; color: rgba(255,255,255,.75); }
  .folio b    { display: block; font-size: 15px; color: #fff; letter-spacing: .5px; }

  /* ── Franja del título ── */
  .titulo {
    border: 1px solid #e2e8f0; border-top: none;
    padding: 20px 22px;
    display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;
  }
  .titulo h1 { font-size: 20px; color: #1a2b4a; line-height: 1.3; }
  .categoria {
    display: inline-block; margin-top: 6px;
    font-size: 11px; font-weight: 700; color: ${c};
    text-transform: uppercase; letter-spacing: .8px;
  }
  .estado {
    flex-shrink: 0;
    background: ${colorEstado}; color: #fff;
    padding: 6px 16px; border-radius: 999px;
    font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px;
  }

  /* ── Bloques de datos ── */
  .seccion {
    border: 1px solid #e2e8f0; border-top: none;
    padding: 18px 22px;
  }
  .seccion:last-of-type { border-radius: 0 0 10px 10px; }

  .seccion-tit {
    font-size: 10px; font-weight: 700; color: #8a9bb0;
    text-transform: uppercase; letter-spacing: 1.2px;
    padding-bottom: 6px; margin-bottom: 12px;
    border-bottom: 2px solid #f0f4f8;
  }

  table.datos { width: 100%; border-collapse: collapse; }
  table.datos td { padding: 7px 0; vertical-align: top; border-bottom: 1px solid #f4f6f9; }
  table.datos tr:last-child td { border-bottom: none; }
  td.et  { width: 34%; color: #8a9bb0; font-weight: 600; }
  td.val { color: #1a2b4a; font-weight: 600; }

  /* ── Barra de ocupación ── */
  .ocup-cab { display: flex; justify-content: space-between; margin-bottom: 6px; }
  .ocup-cab b { color: #1a2b4a; }
  .barra {
    height: 10px; background: #f0f4f8;
    border-radius: 999px; overflow: hidden;
  }
  .barra > div {
    height: 100%; width: ${pct}%;
    background: ${pct >= 90 ? '#e74c3c' : '#4a6fa5'};
    border-radius: 999px;
  }
  .ocup-pie { display: flex; gap: 22px; margin-top: 10px; font-size: 11px; color: #8a9bb0; }
  .ocup-pie b { color: #1a2b4a; }

  /* ── Resumen económico ── */
  table.econ { width: 100%; border-collapse: collapse; }
  table.econ th {
    text-align: left; font-size: 10px; color: #8a9bb0;
    text-transform: uppercase; letter-spacing: .8px;
    padding: 8px 10px; background: #f7f9fc; border-bottom: 1px solid #e2e8f0;
  }
  table.econ th.num, table.econ td.num { text-align: right; }
  table.econ td { padding: 9px 10px; border-bottom: 1px solid #f0f4f8; color: #1a2b4a; }
  table.econ tr.total td {
    background: #f7f9fc; font-weight: 700; font-size: 13px;
    color: #1a2b4a; border-bottom: none;
  }

  .desc { color: #2d3748; text-align: justify; line-height: 1.7; }

  /* ── Firmas y pie ── */
  .firmas { display: flex; gap: 50px; margin-top: 42px; }
  .firma  { flex: 1; text-align: center; }
  .firma-linea { border-top: 1px solid #94a3b8; padding-top: 6px;
                 font-size: 10px; color: #8a9bb0; text-transform: uppercase; letter-spacing: .8px; }

  .pie {
    margin-top: 26px; padding-top: 10px;
    border-top: 1px solid #e2e8f0;
    display: flex; justify-content: space-between;
    font-size: 9.5px; color: #a0aec0;
  }

  /* Barra de acciones: se ve en pantalla, NO se imprime */
  .acciones { text-align: center; margin: 22px 0 8px; }
  .acciones button {
    font: inherit; font-weight: 600; cursor: pointer;
    padding: 9px 22px; margin: 0 5px;
    border-radius: 8px; border: 1px solid #cbd5e1;
    background: #fff; color: #1a2b4a;
  }
  .acciones button.p { background: #1a2b4a; color: #fff; border-color: #1a2b4a; }
  @media print { .acciones { display: none; } }
</style>
</head>
<body>
  <div class="hoja">

    <div class="cab">
      <div>
        <div class="marca">Event<span>Pro</span></div>
        <div class="marca-sub">Ficha Técnica del Evento</div>
      </div>
      <div class="folio">
        Código de registro
        <b>${folio}</b>
      </div>
    </div>

    <div class="titulo">
      <div>
        <h1>${ev.title}</h1>
        <div class="categoria">${ev.cat}</div>
      </div>
      <div class="estado">${ev.status}</div>
    </div>

    <div class="seccion">
      <div class="seccion-tit">Información General</div>
      <table class="datos">
        <tr><td class="et">Fecha</td><td class="val">${fechaLarga}</td></tr>
        <tr><td class="et">Hora de inicio</td><td class="val">${fmtTime(ev.date)} h</td></tr>
        <tr><td class="et">Ubicación</td><td class="val">${ev.loc}</td></tr>
        <tr><td class="et">Categoría</td><td class="val">${ev.cat}</td></tr>
        <tr><td class="et">Estado</td><td class="val">${ev.status}</td></tr>
      </table>
    </div>

    <div class="seccion">
      <div class="seccion-tit">Aforo y Ocupación</div>
      <div class="ocup-cab">
        <span>Asistentes confirmados</span>
        <b>${ev.att} / ${ev.cap} (${pct}%)</b>
      </div>
      <div class="barra"><div></div></div>
      <div class="ocup-pie">
        <span>Capacidad máxima: <b>${ev.cap}</b></span>
        <span>Confirmados: <b>${ev.att}</b></span>
        <span>Cupos disponibles: <b>${libres}</b></span>
      </div>
    </div>

    <div class="seccion">
      <div class="seccion-tit">Resumen Económico</div>
      <table class="econ">
        <tr>
          <th>Concepto</th>
          <th class="num">Cantidad</th>
          <th class="num">Importe</th>
        </tr>
        <tr>
          <td>Entrada${ev.price > 0 ? '' : ' (evento gratuito)'}</td>
          <td class="num">${ev.att}</td>
          <td class="num">${ev.price > 0 ? 'S/ ' + ev.price.toFixed(2) : 'S/ 0.00'}</td>
        </tr>
        <tr class="total">
          <td>Ingresos estimados</td>
          <td class="num"></td>
          <td class="num">S/ ${ingresos.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</td>
        </tr>
      </table>
    </div>

    <div class="seccion">
      <div class="seccion-tit">Descripción</div>
      <p class="desc">${ev.desc || 'Sin descripción registrada.'}</p>

      <div class="firmas">
        <div class="firma"><div class="firma-linea">Organizador</div></div>
        <div class="firma"><div class="firma-linea">Responsable de Sede</div></div>
      </div>
    </div>

    <div class="pie">
      <span>Documento generado por <b>${usuario}</b> el ${emitido}</span>
      <span>EventPro · Sistema de Gestión de Eventos</span>
    </div>

    <div class="acciones">
      <button class="p" onclick="window.print()">Imprimir / Guardar PDF</button>
      <button onclick="window.close()">Cerrar</button>
    </div>

  </div>

  <script>
    window.onload = function () { window.focus(); window.print(); };
  <\/script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) {
    toast('El navegador bloqueó la ventana. Permite las ventanas emergentes.', 'error');
    return;
  }
  win.document.write(html);
  win.document.close();
}

/* ============================================================
   ELIMINAR
   ============================================================ */
function deleteEv(id) {
  const ev = DB.find(e => e.id === id);
  if (!ev) return;
  deletingId = id;
  document.getElementById('del-ev-name').textContent = '"' + ev.title + '"';
  new bootstrap.Modal(document.getElementById('delModal')).show();
}

async function confirmDel() {
  try {
    await apiDelete(deletingId);
    bootstrap.Modal.getInstance(document.getElementById('delModal')).hide();
    await loadEvents();
    toast('Evento eliminado correctamente.', 'success');
  } catch (e) {
    toast('Error al eliminar. Verifica que el servidor esté activo.', 'error');
    console.error(e);
  }
}

/* ============================================================
   CALENDARIO
   ============================================================ */
function buildCal(containerId, large = false) {
  const today    = new Date();
  const firstDay = new Date(calY, calM, 1).getDay();
  const daysInM  = new Date(calY, calM + 1, 0).getDate();
  const prevLast = new Date(calY, calM, 0).getDate();
  const evDays   = DB
    .filter(e => { const d = new Date(e.date); return d.getFullYear() === calY && d.getMonth() === calM; })
    .map(e => new Date(e.date).getDate());

  const pad = large ? 'padding:1rem .5rem;font-size:.9rem;' : '';
  let html = DAYS.map(d => `<div class="cal-dh">${d}</div>`).join('');

  for (let i = firstDay - 1; i >= 0; i--)
    html += `<div class="cal-d other" style="${pad}">${prevLast - i}</div>`;

  for (let d = 1; d <= daysInM; d++) {
    const isToday = d === today.getDate() && calM === today.getMonth() && calY === today.getFullYear();
    const hasEv   = evDays.includes(d);
    html += `<div class="cal-d${isToday ? ' today' : ''}${hasEv ? ' has-ev' : ''}" style="${pad}">${d}</div>`;
  }

  document.getElementById(containerId).innerHTML = html;
}

function renderMiniCal() {
  buildCal('mini-cal');
  document.getElementById('cal-lbl').textContent = MONTHS[calM] + ' ' + calY;
}

function renderFullCal() {
  buildCal('full-cal', true);
  document.getElementById('full-cal-lbl').textContent = MONTHS[calM] + ' ' + calY;
}

function renderMonthList() {
  const evs = DB
    .filter(e => { const d = new Date(e.date); return d.getFullYear() === calY && d.getMonth() === calM; })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const el = document.getElementById('month-list');
  if (!evs.length) {
    el.innerHTML = '<p style="text-align:center;color:var(--muted);font-size:.85rem;padding:1rem 0;">Sin eventos este mes.</p>';
    return;
  }
  el.innerHTML = evs.map(ev => `
    <div class="up-item" onclick="viewEv(${ev.id})">
      <div class="ev-avatar" style="background:${meta(ev.cat,'bg')};color:${meta(ev.cat,'color')};width:36px;height:36px;font-size:14px;">
        <i class="bi ${meta(ev.cat,'icon')}"></i>
      </div>
      <div class="up-item-info">
        <div class="up-item-title">${ev.title}</div>
        <div class="up-item-date">${fmtDate(ev.date)} · ${fmtTime(ev.date)}</div>
      </div>
      <span class="badge-ep badge-${ev.status.toLowerCase()}" style="font-size:.68rem;">${ev.status}</span>
    </div>`).join('');
}

function prevMonth() {
  if (calM === 0) { calM = 11; calY--; } else calM--;
  renderMiniCal();
  if (document.getElementById('full-cal')) renderFullCal();
  renderMonthList();
}

function nextMonth() {
  if (calM === 11) { calM = 0; calY++; } else calM++;
  renderMiniCal();
  if (document.getElementById('full-cal')) renderFullCal();
  renderMonthList();
}

/* ============================================================
   REPORTES
   ============================================================ */
/* Eventos por mes, calculado con los eventos reales de la base de datos. */
function renderBarChart() {
  const box = document.getElementById('bar-chart');
  if (!box) return;

  const meses = calcPorMes();
  if (!meses.length) {
    box.innerHTML = '<div style="margin:auto;color:var(--muted);font-size:.85rem;">Aún no hay eventos registrados.</div>';
    return;
  }

  const max = Math.max(...meses.map(m => m.eventos), 1);

  box.innerHTML = meses.map(m => {
    const alto = Math.round(m.eventos / max * 100);
    const top  = m.eventos === max;   // el mes más cargado se resalta en naranja
    return `
      <div class="bar-item" title="${m.etiqueta}: ${m.eventos} evento(s), ${soles(m.ingresos)}">
        <div class="bar-val">${m.eventos}</div>
        <div class="bar" style="height:${alto}%;background:${top
          ? 'linear-gradient(180deg,#f39c12,#e67e22)'
          : 'linear-gradient(180deg,#6c9bd2,#4a6fa5)'};"></div>
        <div class="bar-lbl">${m.etiqueta.slice(0, 3)}</div>
      </div>`;
  }).join('');
}

function renderTop5() {
  const sorted = [...DB].sort((a, b) => b.att - a.att).slice(0, 5);
  const max    = sorted[0]?.att || 1;
  document.getElementById('top5').innerHTML = sorted.map((ev, i) => `
    <div style="margin-bottom:.9rem;">
      <div class="d-flex justify-content-between align-items-center mb-1">
        <div class="d-flex align-items-center gap-2">
          <span style="font-size:.73rem;font-weight:700;color:var(--muted);width:16px;">${i + 1}</span>
          <span style="font-size:.84rem;font-weight:600;color:var(--primary);">${ev.title}</span>
        </div>
        <span style="font-size:.82rem;font-weight:700;color:var(--secondary);">${ev.att.toLocaleString()}</span>
      </div>
      <div class="prog" style="height:6px;">
        <div class="prog-bar" style="width:${Math.round(ev.att / max * 100)}%;background:${meta(ev.cat,'color')};"></div>
      </div>
    </div>`).join('');
}

/* ── Cálculos base: todo sale del caché DB ────────────────── */

/* Ingreso de un evento = precio de entrada × asistentes confirmados */
function ingresoDe(ev) {
  return (ev.price || 0) * (ev.att || 0);
}

/* Resumen global: cuánto gané, cuánta gente vino, qué tan lleno estuvo. */
function calcResumen() {
  const ingresos   = DB.reduce((s, ev) => s + ingresoDe(ev), 0);
  const asistentes = DB.reduce((s, ev) => s + (ev.att || 0), 0);
  const aforo      = DB.reduce((s, ev) => s + (ev.cap || 0), 0);
  const mejor      = [...DB].sort((a, b) => ingresoDe(b) - ingresoDe(a))[0] || null;

  return {
    eventos:    DB.length,
    ingresos,
    asistentes,
    aforo,
    ocupacion:  aforo > 0 ? Math.round(asistentes / aforo * 100) : 0,
    ticket:     asistentes > 0 ? ingresos / asistentes : 0,   // ingreso promedio por asistente
    mejor,
  };
}

/* Agrupa por categoría: eventos, asistentes e ingresos. */
function calcPorCategoria() {
  const mapa = {};
  DB.forEach(ev => {
    const cat = ev.cat || 'Otro';
    if (!mapa[cat]) mapa[cat] = { cat, eventos: 0, asistentes: 0, ingresos: 0 };
    mapa[cat].eventos++;
    mapa[cat].asistentes += ev.att || 0;
    mapa[cat].ingresos   += ingresoDe(ev);
  });
  return Object.values(mapa).sort((a, b) => b.ingresos - a.ingresos);
}

/* Agrupa por mes (solo los meses que tienen eventos). */
function calcPorMes() {
  const mapa = {};
  DB.forEach(ev => {
    const d    = new Date(ev.date);
    const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!mapa[clave]) {
      mapa[clave] = {
        clave,
        etiqueta: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
        eventos: 0, asistentes: 0, ingresos: 0,
      };
    }
    mapa[clave].eventos++;
    mapa[clave].asistentes += ev.att || 0;
    mapa[clave].ingresos   += ingresoDe(ev);
  });
  return Object.values(mapa).sort((a, b) => a.clave.localeCompare(b.clave));
}

/* Formatea un monto en soles: 42000 → "S/ 42,000.00" */
function soles(n) {
  return 'S/ ' + (n || 0).toLocaleString('es-PE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
}

/* ── Tarjetas "¿cuánto gané?" ─────────────────────────────── */
function renderKpis() {
  const box = document.getElementById('rep-kpis');
  if (!box) return;
  const r = calcResumen();

  const tarjetas = [
    { c: 'green',  icon: 'bi-cash-coin',    val: soles(r.ingresos),  lbl: 'Ingresos Totales' },
    { c: 'blue',   icon: 'bi-ticket-perforated', val: soles(r.ticket), lbl: 'Ingreso por Asistente' },
    { c: 'orange', icon: 'bi-people-fill',  val: r.ocupacion + '%',   lbl: `Ocupación (${r.asistentes.toLocaleString()} de ${r.aforo.toLocaleString()})` },
    { c: 'purple', icon: 'bi-trophy-fill',  val: r.mejor ? soles(ingresoDe(r.mejor)) : soles(0),
      lbl: r.mejor ? 'Más rentable: ' + r.mejor.title : 'Sin eventos' },
  ];

  box.innerHTML = tarjetas.map(t => `
    <div class="col-12 col-sm-6 col-xl-3">
      <div class="stat-card c-${t.c}">
        <div class="stat-icon c-${t.c}"><i class="bi ${t.icon}"></i></div>
        <div class="stat-value" style="font-size:1.35rem;">${t.val}</div>
        <div class="stat-label">${t.lbl}</div>
      </div>
    </div>`).join('');
}

/* ── Donut real: eventos por categoría ────────────────────── */
function renderDonut() {
  const aro    = document.getElementById('donut');
  const valor  = document.getElementById('donut-val');
  const leyenda = document.getElementById('donut-legend');
  if (!aro || !leyenda) return;

  const cats  = calcPorCategoria().sort((a, b) => b.eventos - a.eventos);
  const total = DB.length;
  valor.textContent = total;

  if (!total) {
    aro.style.background = '#f0f4f8';
    leyenda.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:.82rem;">Aún no hay eventos.</div>';
    return;
  }

  /* Construye el conic-gradient tramo por tramo */
  let acum = 0;
  const tramos = cats.map(c => {
    const desde = acum;
    acum += c.eventos / total * 100;
    return `${meta(c.cat, 'color')} ${desde}% ${acum}%`;
  });
  aro.style.background = `conic-gradient(${tramos.join(',')})`;

  leyenda.innerHTML = cats.map(c => `
    <div class="legend-item">
      <div class="legend-dot" style="background:${meta(c.cat, 'color')}"></div>
      <span>${c.cat} (${Math.round(c.eventos / total * 100)}%)</span>
      <span class="ms-auto fw-bold">${c.eventos}</span>
    </div>`).join('');
}

/* ── Tabla "Resumen de Ventas" con datos reales ───────────── */
function renderSalesTable() {
  const tb = document.getElementById('sales-tbody');
  if (!tb) return;

  const cats = calcPorCategoria();
  if (!cats.length) {
    tb.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);">Sin datos.</td></tr>';
    return;
  }

  const r = calcResumen();
  tb.innerHTML = cats.map(c => `
    <tr>
      <td style="font-weight:600;color:${meta(c.cat, 'color')};">${c.cat}</td>
      <td>${c.eventos}</td>
      <td>${c.asistentes.toLocaleString()}</td>
      <td style="color:#27ae60;font-weight:600;">${soles(c.ingresos)}</td>
    </tr>`).join('') + `
    <tr style="background:var(--bg-light);">
      <td style="font-weight:700;color:var(--primary);">TOTAL</td>
      <td style="font-weight:700;">${r.eventos}</td>
      <td style="font-weight:700;">${r.asistentes.toLocaleString()}</td>
      <td style="color:#27ae60;font-weight:700;">${soles(r.ingresos)}</td>
    </tr>`;
}

/* Pinta toda la vista de reportes */
function renderReportes() {
  renderKpis();
  renderBarChart();
  renderDonut();
  renderTop5();
  renderSalesTable();
}

/* ============================================================
   DESCARGAS – CSV (se abre directo en Excel)
   ============================================================ */

/* Convierte filas a CSV y dispara la descarga.
   Usa ";" y BOM porque es lo que Excel en español espera. */
function descargarCSV(nombre, filas) {
  if (!DB.length) { toast('No hay datos para exportar.', 'error'); return; }

  const csv = filas.map(fila =>
    fila.map(celda => {
      const txt = String(celda ?? '');
      return /[";\n]/.test(txt) ? `"${txt.replace(/"/g, '""')}"` : txt;
    }).join(';')
  ).join('\r\n');

  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `${nombre}-${toInputDate(new Date())}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  toast(`Descargado: ${a.download}`);
}

function csvIngresosCategoria() {
  const r    = calcResumen();
  const filas = [['Categoría', 'Eventos', 'Asistentes', 'Ingresos (S/)']];
  calcPorCategoria().forEach(c => filas.push([c.cat, c.eventos, c.asistentes, c.ingresos.toFixed(2)]));
  filas.push(['TOTAL', r.eventos, r.asistentes, r.ingresos.toFixed(2)]);
  descargarCSV('ingresos-por-categoria', filas);
}

function csvIngresosMes() {
  const r    = calcResumen();
  const filas = [['Mes', 'Eventos', 'Asistentes', 'Ingresos (S/)']];
  calcPorMes().forEach(m => filas.push([m.etiqueta, m.eventos, m.asistentes, m.ingresos.toFixed(2)]));
  filas.push(['TOTAL', r.eventos, r.asistentes, r.ingresos.toFixed(2)]);
  descargarCSV('ingresos-por-mes', filas);
}

function csvEventos() {
  const filas = [[
    'ID', 'Evento', 'Categoría', 'Fecha', 'Hora', 'Ubicación',
    'Capacidad', 'Asistentes', 'Ocupación (%)', 'Precio (S/)', 'Ingresos (S/)', 'Estado',
  ]];

  DB.forEach(ev => filas.push([
    ev.id,
    ev.title,
    ev.cat,
    fmtDate(ev.date),
    fmtTime(ev.date),
    ev.loc,
    ev.cap,
    ev.att,
    ev.cap > 0 ? Math.round(ev.att / ev.cap * 100) : 0,
    (ev.price || 0).toFixed(2),
    ingresoDe(ev).toFixed(2),
    ev.status,
  ]));

  descargarCSV('listado-de-eventos', filas);
}

/* ============================================================
   DESCARGA – REPORTE FINANCIERO IMPRIMIBLE (PDF)
   ============================================================ */
function printReporte() {
  if (!DB.length) { toast('No hay datos para generar el reporte.', 'error'); return; }

  const r       = calcResumen();
  const cats    = calcPorCategoria();
  const meses   = calcPorMes();
  const top     = [...DB].sort((a, b) => ingresoDe(b) - ingresoDe(a)).slice(0, 5);
  const usuario = localStorage.getItem('username') || 'usuario';
  const maxMes  = Math.max(...meses.map(m => m.ingresos), 1);

  const emitido = new Date().toLocaleString('es-PE', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  const html = `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Reporte de Ingresos – EventPro</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    color: #2d3748; font-size: 12px; line-height: 1.5;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .hoja { max-width: 190mm; margin: 0 auto; }

  .cab {
    display: flex; justify-content: space-between; align-items: center;
    background: #1a2b4a; color: #fff; padding: 18px 22px; border-radius: 10px 10px 0 0;
  }
  .marca { font-size: 19px; font-weight: 700; }
  .marca span { color: #6c9bd2; }
  .marca-sub { font-size: 10px; color: rgba(255,255,255,.65); margin-top: 2px;
               text-transform: uppercase; letter-spacing: 1.4px; }
  .periodo { text-align: right; font-size: 10px; color: rgba(255,255,255,.75); }
  .periodo b { display: block; font-size: 14px; color: #fff; }

  .seccion { border: 1px solid #e2e8f0; border-top: none; padding: 18px 22px; }
  .seccion:last-of-type { border-radius: 0 0 10px 10px; }
  .seccion-tit {
    font-size: 10px; font-weight: 700; color: #8a9bb0;
    text-transform: uppercase; letter-spacing: 1.2px;
    padding-bottom: 6px; margin-bottom: 12px; border-bottom: 2px solid #f0f4f8;
  }

  /* Tarjetas resumen */
  .kpis { display: flex; gap: 10px; }
  .kpi {
    flex: 1; background: #f7f9fc; border: 1px solid #e9eef4;
    border-radius: 8px; padding: 12px; text-align: center;
  }
  .kpi-val { font-size: 16px; font-weight: 700; color: #1a2b4a; }
  .kpi-val.verde { color: #1e7d4d; }
  .kpi-lbl { font-size: 9px; color: #8a9bb0; text-transform: uppercase;
             letter-spacing: .7px; margin-top: 3px; }

  table { width: 100%; border-collapse: collapse; }
  th {
    text-align: left; font-size: 9.5px; color: #8a9bb0;
    text-transform: uppercase; letter-spacing: .7px;
    padding: 8px 10px; background: #f7f9fc; border-bottom: 1px solid #e2e8f0;
  }
  td { padding: 8px 10px; border-bottom: 1px solid #f0f4f8; color: #1a2b4a; }
  th.num, td.num { text-align: right; }
  td.dinero { color: #1e7d4d; font-weight: 600; }
  tr.total td { background: #f7f9fc; font-weight: 700; border-bottom: none; }

  /* Barras de ingresos por mes */
  .mes { display: flex; align-items: center; gap: 10px; margin-bottom: 7px; }
  .mes-lbl { width: 105px; font-size: 11px; color: #64748b; }
  .mes-barra { flex: 1; height: 14px; background: #f0f4f8; border-radius: 4px; overflow: hidden; }
  .mes-barra > div { height: 100%; background: #4a6fa5; border-radius: 4px; }
  .mes-val { width: 95px; text-align: right; font-size: 11px; font-weight: 700; color: #1a2b4a; }

  .pie {
    margin-top: 22px; padding-top: 10px; border-top: 1px solid #e2e8f0;
    display: flex; justify-content: space-between; font-size: 9.5px; color: #a0aec0;
  }
  .acciones { text-align: center; margin: 22px 0 8px; }
  .acciones button {
    font: inherit; font-weight: 600; cursor: pointer; padding: 9px 22px; margin: 0 5px;
    border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #1a2b4a;
  }
  .acciones button.p { background: #1a2b4a; color: #fff; border-color: #1a2b4a; }
  @media print { .acciones { display: none; } }
</style>
</head>
<body>
  <div class="hoja">

    <div class="cab">
      <div>
        <div class="marca">Event<span>Pro</span></div>
        <div class="marca-sub">Reporte de Ingresos y Rendimiento</div>
      </div>
      <div class="periodo">
        Total facturado
        <b>${soles(r.ingresos)}</b>
      </div>
    </div>

    <div class="seccion">
      <div class="seccion-tit">Resumen General</div>
      <div class="kpis">
        <div class="kpi">
          <div class="kpi-val verde">${soles(r.ingresos)}</div>
          <div class="kpi-lbl">Ingresos Totales</div>
        </div>
        <div class="kpi">
          <div class="kpi-val">${r.eventos}</div>
          <div class="kpi-lbl">Eventos</div>
        </div>
        <div class="kpi">
          <div class="kpi-val">${r.asistentes.toLocaleString()}</div>
          <div class="kpi-lbl">Asistentes</div>
        </div>
        <div class="kpi">
          <div class="kpi-val">${r.ocupacion}%</div>
          <div class="kpi-lbl">Ocupación</div>
        </div>
        <div class="kpi">
          <div class="kpi-val verde">${soles(r.ticket)}</div>
          <div class="kpi-lbl">Por Asistente</div>
        </div>
      </div>
    </div>

    <div class="seccion">
      <div class="seccion-tit">Ingresos por Categoría</div>
      <table>
        <tr>
          <th>Categoría</th>
          <th class="num">Eventos</th>
          <th class="num">Asistentes</th>
          <th class="num">Ingresos</th>
          <th class="num">% del total</th>
        </tr>
        ${cats.map(c => `
        <tr>
          <td>${c.cat}</td>
          <td class="num">${c.eventos}</td>
          <td class="num">${c.asistentes.toLocaleString()}</td>
          <td class="num dinero">${soles(c.ingresos)}</td>
          <td class="num">${r.ingresos > 0 ? Math.round(c.ingresos / r.ingresos * 100) : 0}%</td>
        </tr>`).join('')}
        <tr class="total">
          <td>TOTAL</td>
          <td class="num">${r.eventos}</td>
          <td class="num">${r.asistentes.toLocaleString()}</td>
          <td class="num">${soles(r.ingresos)}</td>
          <td class="num">100%</td>
        </tr>
      </table>
    </div>

    <div class="seccion">
      <div class="seccion-tit">Ingresos por Mes</div>
      ${meses.map(m => `
        <div class="mes">
          <div class="mes-lbl">${m.etiqueta}</div>
          <div class="mes-barra"><div style="width:${Math.round(m.ingresos / maxMes * 100)}%"></div></div>
          <div class="mes-val">${soles(m.ingresos)}</div>
        </div>`).join('')}
    </div>

    <div class="seccion">
      <div class="seccion-tit">Top 5 Eventos Más Rentables</div>
      <table>
        <tr>
          <th>#</th>
          <th>Evento</th>
          <th>Categoría</th>
          <th class="num">Asistentes</th>
          <th class="num">Ingresos</th>
        </tr>
        ${top.map((ev, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${ev.title}</td>
          <td>${ev.cat}</td>
          <td class="num">${ev.att.toLocaleString()}</td>
          <td class="num dinero">${soles(ingresoDe(ev))}</td>
        </tr>`).join('')}
      </table>
    </div>

    <div class="pie">
      <span>Reporte generado por <b>${usuario}</b> el ${emitido}</span>
      <span>EventPro · Sistema de Gestión de Eventos</span>
    </div>

    <div class="acciones">
      <button class="p" onclick="window.print()">Imprimir / Guardar PDF</button>
      <button onclick="window.close()">Cerrar</button>
    </div>

  </div>

  <script>
    window.onload = function () { window.focus(); window.print(); };
  <\/script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) {
    toast('El navegador bloqueó la ventana. Permite las ventanas emergentes.', 'error');
    return;
  }
  win.document.write(html);
  win.document.close();
}

/* ============================================================
   GESTIÓN DE USUARIOS (solo ADMIN)
   ============================================================ */

let USERS = [];   // caché de usuarios cargados

/* Muestra el enlace "Usuarios" en la barra solo si el rol es ADMIN. */
function setupAdminUI() {
  if (localStorage.getItem('rol') === 'ADMIN') {
    const li = document.getElementById('nav-usuarios');
    if (li) li.style.display = '';
  }
}

/* Carga la lista de usuarios desde el backend. */
async function loadUsuarios() {
  try {
    const res = checkAuth(await fetch(API_USERS, { headers: authHeaders() }));
    if (res.status === 403) {
      toast('No tienes permisos para ver los usuarios.', 'error');
      return;
    }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    USERS = await res.json();
    renderUsuarios();
  } catch (e) {
    toast('No se pudieron cargar los usuarios.', 'error');
    console.error(e);
  }
}

function renderUsuarios() {
  const yo = localStorage.getItem('username');
  const tb = document.getElementById('users-tbody');
  if (!tb) return;

  tb.innerHTML = USERS.map(u => {
    const esYo    = u.username === yo;
    const esAdmin = u.rol === 'ADMIN';
    return `
      <tr>
        <td style="color:var(--muted);">${u.id}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="user-avatar" style="width:30px;height:30px;font-size:.7rem;">${u.username.slice(0,2).toUpperCase()}</div>
            <span style="font-weight:600;">${u.username}</span>
            ${esYo ? '<span class="ev-sub">(tú)</span>' : ''}
          </div>
        </td>
        <td>
          <span class="badge-ep ${esAdmin ? 'badge-activo' : 'badge-pendiente'}">
            <i class="bi ${esAdmin ? 'bi-shield-lock' : 'bi-person'} me-1"></i>${u.rol}
          </span>
        </td>
        <td>
          <button class="btn-act btn-del2" onclick="eliminarUsuario(${u.id}, '${u.username}')"
                  title="${esYo ? 'No puedes eliminar tu propia cuenta' : 'Eliminar usuario'}"
                  ${esYo ? 'disabled style="opacity:.4;cursor:not-allowed;"' : ''}>
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>`;
  }).join('');
}

/* Crea un usuario nuevo (el backend cifra la contraseña con BCrypt). */
async function crearUsuario() {
  const username = document.getElementById('uName').value.trim();
  const password = document.getElementById('uPass').value;
  const rol      = document.getElementById('uRol').value;

  if (username.length < 3) { toast('El usuario debe tener al menos 3 caracteres.', 'error'); return; }
  if (password.length < 6) { toast('La contraseña debe tener al menos 6 caracteres.', 'error'); return; }

  try {
    const res = checkAuth(await fetch(API_USERS, {
      method:  'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body:    JSON.stringify({ username, password, rol }),
    }));

    if (!res.ok) {
      throw new Error(await leerErrorValidacion(res, 'No se pudo crear el usuario'));
    }

    document.getElementById('userForm').reset();
    toast(`Usuario "${username}" creado correctamente.`);
    loadUsuarios();

  } catch (e) {
    toast(e.message || 'Error al crear el usuario.', 'error');
    console.error(e);
  }
}

/* Elimina un usuario tras confirmar. */
async function eliminarUsuario(id, username) {
  if (!confirm(`¿Eliminar al usuario "${username}"? Esta acción no se puede deshacer.`)) return;

  try {
    const res = checkAuth(await fetch(API_USERS + '/' + id, {
      method:  'DELETE',
      headers: authHeaders(),
    }));

    if (!res.ok) {
      throw new Error(await leerErrorValidacion(res, 'No se pudo eliminar'));
    }

    toast(`Usuario "${username}" eliminado.`);
    loadUsuarios();

  } catch (e) {
    toast(e.message || 'Error al eliminar el usuario.', 'error');
    console.error(e);
  }
}

/* ============================================================
   TOAST
   ============================================================ */
function toast(msg, type = 'success') {
  document.getElementById('t-msg').textContent = msg;
  document.getElementById('t-icon').className  =
    type === 'success' ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill';
  document.getElementById('t-icon').style.color =
    type === 'success' ? '#27ae60' : '#e74c3c';
  document.getElementById('appToast').style.background =
    type === 'success' ? '#fff' : '#fff5f5';
  new bootstrap.Toast(document.getElementById('appToast'), { delay: 3500 }).show();
}

/* ============================================================
   AUXILIARES
   ============================================================ */
function meta(cat, key) {
  return (CAT_META[cat] || CAT_META['Otro'])[key];
}

function fmtDate(s) {
  const d = new Date(s);
  const M = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  return `${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}`;
}

function fmtTime(s) {
  const d = new Date(s);
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

/* ============================================================
   NOTIFICACIONES
   Se generan a partir de los eventos cargados desde el backend.
   El estado "leída" se guarda en localStorage por usuario.
   ============================================================ */

const NOTIF_READ_KEY = () => 'notif-leidas-' + (localStorage.getItem('username') || 'anon');

/* Claves de las notificaciones que el usuario ya leyó. */
function readNotifs() {
  try { return new Set(JSON.parse(localStorage.getItem(NOTIF_READ_KEY())) || []); }
  catch (_) { return new Set(); }
}

function saveReadNotifs(set) {
  localStorage.setItem(NOTIF_READ_KEY(), JSON.stringify([...set]));
}

/* Construye la lista de notificaciones a partir del caché DB. */
function buildNotifs() {
  const now   = new Date();
  const DIA   = 86400000;
  const list  = [];

  DB.forEach(ev => {
    const fecha = new Date(ev.date);
    const dias  = Math.ceil((fecha - now) / DIA);
    const pct   = ev.cap > 0 ? Math.round(ev.att / ev.cap * 100) : 0;

    /* Evento que ocurre dentro de los próximos 7 días */
    if (dias >= 0 && dias <= 7) {
      list.push({
        key:   'proximo-' + ev.id,
        evId:  ev.id,
        icon:  'bi-calendar-event-fill',
        bg:    '#ebf3fb', color: '#4a6fa5',
        title: 'Evento próximo',
        text:  `"${ev.title}" ${dias === 0 ? 'es hoy' : dias === 1 ? 'es mañana' : 'en ' + dias + ' días'}.`,
        time:  `${fmtDate(ev.date)} · ${fmtTime(ev.date)}`,
        order: dias,
      });
    }

    /* Aforo casi completo */
    if (pct >= 90 && fecha >= now) {
      list.push({
        key:   'aforo-' + ev.id,
        evId:  ev.id,
        icon:  'bi-people-fill',
        bg:    '#fdecea', color: '#e74c3c',
        title: 'Aforo casi completo',
        text:  `"${ev.title}" está al ${pct}% (${ev.att}/${ev.cap} asistentes).`,
        time:  fmtDate(ev.date),
        order: 10,
      });
    }

    /* Evento pendiente de confirmar */
    if (ev.status === 'Pendiente' && fecha >= now) {
      list.push({
        key:   'pendiente-' + ev.id,
        evId:  ev.id,
        icon:  'bi-clock-history',
        bg:    '#f5eef8', color: '#8e44ad',
        title: 'Evento pendiente',
        text:  `"${ev.title}" sigue pendiente de confirmación.`,
        time:  fmtDate(ev.date),
        order: 20,
      });
    }

    /* Ya pasó la fecha pero no está finalizado */
    if (fecha < now && ev.status !== 'Finalizado') {
      list.push({
        key:   'vencido-' + ev.id,
        evId:  ev.id,
        icon:  'bi-exclamation-triangle-fill',
        bg:    '#fef0e7', color: '#e67e22',
        title: 'Evento sin cerrar',
        text:  `"${ev.title}" ya pasó y sigue como "${ev.status}".`,
        time:  fmtDate(ev.date),
        order: 30,
      });
    }
  });

  return list.sort((a, b) => a.order - b.order).slice(0, 20);
}

/* Pinta la campana (contador) y el panel desplegable. */
function renderNotifs() {
  const listEl  = document.getElementById('notif-list');
  const countEl = document.getElementById('notif-count');
  if (!listEl || !countEl) return;

  const notifs = buildNotifs();
  const leidas = readNotifs();
  const nuevas = notifs.filter(n => !leidas.has(n.key)).length;

  /* Contador rojo sobre la campana */
  countEl.textContent = nuevas > 9 ? '9+' : nuevas;
  countEl.classList.toggle('d-none', nuevas === 0);

  if (!notifs.length) {
    listEl.innerHTML = `
      <div class="notif-empty">
        <i class="bi bi-bell-slash"></i>
        No tienes notificaciones por ahora.
      </div>`;
    return;
  }

  listEl.innerHTML = notifs.map(n => `
    <div class="notif-item ${leidas.has(n.key) ? '' : 'unread'}"
         onclick="openNotif('${n.key}', ${n.evId})">
      <div class="notif-icon" style="background:${n.bg};color:${n.color};">
        <i class="bi ${n.icon}"></i>
      </div>
      <div>
        <div class="notif-title">${n.title}</div>
        <div class="notif-text">${n.text}</div>
        <div class="notif-time"><i class="bi bi-clock me-1"></i>${n.time}</div>
      </div>
    </div>`).join('');
}

/* Abre / cierra el panel al pulsar la campana. */
function toggleNotif(e) {
  if (e) e.stopPropagation();
  const panel = document.getElementById('notif-panel');
  const bell  = document.getElementById('notif-btn');
  const abrir = !panel.classList.contains('open');

  panel.classList.toggle('open', abrir);
  bell.classList.toggle('open', abrir);
  if (abrir) renderNotifs();
}

function closeNotif() {
  document.getElementById('notif-panel')?.classList.remove('open');
  document.getElementById('notif-btn')?.classList.remove('open');
}

/* Al hacer clic en una notificación: se marca como leída y se abre el evento. */
function openNotif(key, evId) {
  const leidas = readNotifs();
  leidas.add(key);
  saveReadNotifs(leidas);

  closeNotif();
  renderNotifs();
  viewEv(evId);
}

function markAllNotifRead() {
  const leidas = readNotifs();
  buildNotifs().forEach(n => leidas.add(n.key));
  saveReadNotifs(leidas);
  renderNotifs();
  toast('Todas las notificaciones fueron marcadas como leídas.');
}

/* Cierra el panel al hacer clic fuera o con la tecla Escape. */
document.addEventListener('click', e => {
  if (!e.target.closest('.notif-wrap')) closeNotif();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeNotif();
});

/* Refresca todas las vistas que usan el caché DB */
function refresh() {
  renderDashTable();
  renderEvTable();
  renderUpcoming();
  renderMiniCal();
  renderNotifs();
  renderReportes();
  loadStats();
}

/* ============================================================
   INICIO
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  loadEvents();          // carga eventos desde Spring Boot
  renderBarChart();
  renderMonthList();
  setupLogout();         // botón de cerrar sesión (Spring Security)
  setupAdminUI();        // muestra "Usuarios" solo si el rol es ADMIN
});

/* Inserta un botón de "Cerrar sesión" y muestra el usuario conectado. */
function setupLogout() {
  const actions = document.querySelector('.ep-nav-actions');
  if (!actions) return;

  const user = localStorage.getItem('username') || 'usuario';

  // Muestra el usuario real en el avatar de la barra
  const avatar = actions.querySelector('.user-avatar');
  const name   = actions.querySelector('.user-name');
  if (avatar) avatar.textContent = user.slice(0, 2).toUpperCase();
  if (name)   name.textContent   = user;

  const btn = document.createElement('button');
  btn.className = 'btn-logout';
  btn.innerHTML = '<i class="bi bi-box-arrow-right me-1"></i>Salir';
  btn.title = 'Cerrar sesión';
  btn.onclick = logout;
  actions.appendChild(btn);
}
