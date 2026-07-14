# Guía de Despliegue — EventPro

Objetivo: que cualquiera pueda entrar a la aplicación desde internet con un enlace.

Como Vercel **no ejecuta Java**, el proyecto se reparte en tres servicios gratuitos:

| Parte | Servicio | Qué hace |
|---|---|---|
| Frontend (HTML, CSS, JS) | **Vercel** | La página que ve el usuario |
| Backend (Spring Boot) | **Render** | La API REST con la lógica y la seguridad JWT |
| Base de datos (PostgreSQL) | **Neon** | Guarda los eventos y usuarios |

Los tres se registran con tu cuenta de Google. Sigue los pasos **en orden**.

---

## PASO 1 — Subir el código a GitHub

Vercel y Render leen el código desde GitHub, así que primero hay que subirlo.

1. Entra a **https://github.com/new**
2. Nombre del repositorio: `eventpro`
3. Marca **Public**.
4. **NO** marques "Add a README file" (debe quedar vacío).
5. Clic en **Create repository**.

GitHub te mostrará una URL parecida a `https://github.com/TU-USUARIO/eventpro.git`.
Ahora, en la terminal, **dentro de la carpeta del proyecto**, ejecuta (cambia `TU-USUARIO`):

```bash
git remote add origin https://github.com/TU-USUARIO/eventpro.git
git push -u origin main
```

Si te pide usuario y contraseña, usa tu usuario de GitHub y un **token** en vez de la
contraseña (GitHub → Settings → Developer settings → Personal access tokens).

---

## PASO 2 — Base de datos PostgreSQL en Neon (gratis)

1. Entra a **https://neon.tech** → **Sign up with Google**.
2. Crea un proyecto: nombre `eventpro`, región la más cercana (por ejemplo *AWS us-east-2*).
3. Al terminar te muestra una **Connection string** parecida a esto:

   ```
   postgresql://neondb_owner:AbC123xyz@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

4. **Cópiala y guárdala.** De ahí salen los tres datos que necesitarás en el Paso 3:

   | Dato | De dónde sale | Ejemplo |
   |---|---|---|
   | Usuario | lo que va antes de los `:` | `neondb_owner` |
   | Contraseña | entre `:` y `@` | `AbC123xyz` |
   | Host + base | desde `ep-...` hasta `/neondb` | `ep-cool-name-123456.us-east-2.aws.neon.tech/neondb` |

---

## PASO 3 — Backend Spring Boot en Render (gratis)

1. Entra a **https://render.com** → **Get Started** → inicia sesión con GitHub.
2. Clic en **New +** → **Web Service**.
3. Conecta tu repositorio `eventpro`.
4. Configura así:

   | Campo | Valor |
   |---|---|
   | Name | `eventpro-backend` |
   | Language / Runtime | **Docker** (lo detecta solo, por el `Dockerfile`) |
   | Root Directory | `eventpro-backend` |
   | Instance Type | **Free** |

5. Baja hasta **Environment Variables** y agrega estas cuatro
   (reemplaza con tus datos de Neon del Paso 2):

   | Key | Value |
   |---|---|
   | `SPRING_DATASOURCE_URL` | `jdbc:postgresql://ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require` |
   | `SPRING_DATASOURCE_USERNAME` | `neondb_owner` |
   | `SPRING_DATASOURCE_PASSWORD` | `AbC123xyz` |
   | `JWT_SECRET` | una frase larga tuya, mínimo 32 caracteres |

   > ⚠️ Fíjate que la URL empieza con **`jdbc:postgresql://`** (no con `postgresql://`)
   > y que termina en **`?sslmode=require`**. Es el formato que entiende Java.

6. Clic en **Deploy Web Service**. La primera construcción tarda **entre 5 y 10 minutos**
   (compila el proyecto con Maven). Cuando el estado diga **Live**, copia la URL, que será
   algo como:

   ```
   https://eventpro-backend.onrender.com
   ```

7. **Comprueba que funciona:** abre esa URL en el navegador con `/api/eventos` al final.
   Si responde **403 Forbidden**, ¡está perfecto! Significa que el backend vive y que la
   seguridad JWT está protegiendo la ruta (sin token no entra nadie).

---

## PASO 4 — Decirle al frontend dónde está el backend

Abre el archivo **`config.js`** y reemplaza la URL por la que te dio Render:

```js
const BACKEND_PROD = 'https://eventpro-backend.onrender.com';   // ← la tuya
```

Guarda y sube el cambio:

```bash
git add config.js
git commit -m "Apunta el frontend al backend de Render"
git push
```

---

## PASO 5 — Frontend en Vercel (gratis)

1. Entra a **https://vercel.com** → **Sign up** con GitHub.
2. **Add New...** → **Project** → importa el repositorio `eventpro`.
3. Configura así:

   | Campo | Valor |
   |---|---|
   | Framework Preset | **Other** |
   | Root Directory | `./` (la raíz, no la cambies) |
   | Build Command | *déjalo vacío* |
   | Output Directory | *déjalo vacío* |

   No hay que compilar nada: es HTML, CSS y JS puro. La carpeta del backend se ignora
   automáticamente gracias al archivo `.vercelignore`.

4. Clic en **Deploy**. En menos de un minuto te da tu enlace público:

   ```
   https://eventpro.vercel.app
   ```

---

## PASO 6 — Probar

Abre tu enlace de Vercel e inicia sesión:

- **Usuario:** `admin` · **Contraseña:** `admin123`
- **Usuario:** `usuario` · **Contraseña:** `usuario123`

La **primera vez del día puede tardar hasta 1 minuto** en entrar: el plan gratuito de
Render apaga el servidor tras 15 minutos sin visitas y la primera petición lo despierta.
La pantalla de login ya avisa de esto con un mensaje. Las siguientes cargas son instantáneas.

---

## Preguntas frecuentes

**¿Es realmente gratis?**
Sí. Vercel (hobby), Render (free web service) y Neon (free tier) no piden tarjeta para
este uso. La única limitación es el "sueño" del backend en Render.

**¿Cómo evito que el backend se duerma?**
Puedes usar un servicio como [UptimeRobot](https://uptimerobot.com) que visita tu URL cada
5 minutos y lo mantiene despierto (también gratis). Es opcional.

**Cambié algo en el código, ¿cómo lo actualizo?**
Solo haz `git push`. Vercel y Render se enteran solos y vuelven a desplegar.

**¿Se pierden los eventos que creo?**
No. Se guardan en la base de datos de Neon, que es permanente. Los eventos y usuarios de
ejemplo los crea `DataInitializer.java` la primera vez que la base está vacía.

**Cambia la contraseña de `admin` antes de mostrar la app a mucha gente**, porque las
credenciales de ejemplo aparecen escritas en la pantalla de login (`login.html`).
