/* ============================================================
   EventPro – config.js
   Único lugar donde se define a qué backend apunta el frontend.

   - En tu PC (localhost) apunta al Spring Boot local: puerto 8080.
   - En internet (Vercel) apunta al backend desplegado en Render.

   👉 IMPORTANTE: al desplegar, reemplaza BACKEND_PROD por la URL
      real que te dé Render (sin barra "/" al final).
   ============================================================ */

const BACKEND_PROD = 'https://eventpro-backend-9hx0.onrender.com';

const BACKEND_URL = (() => {
  const host = window.location.hostname;

  /* Abriendo el proyecto en tu computadora (localhost, 127.0.0.1
     o el archivo directamente con doble clic → hostname vacío). */
  if (host === 'localhost' || host === '127.0.0.1' || host === '') {
    return 'http://localhost:8080';
  }

  /* Publicado en internet (Vercel u otro dominio). */
  return BACKEND_PROD;
})();

/* Base de todas las llamadas a la API. */
const API_BASE = BACKEND_URL + '/api';
