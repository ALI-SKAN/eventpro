# ══════════════════════════════════════════════════════════════
#            UNIVERSIDAD TECNOLÓGICA DEL PERÚ
# ══════════════════════════════════════════════════════════════

**FACULTAD DE INGENIERÍA**

**CARRERA:** Ingeniería de Sistemas / Software

**CURSO:** Marcos de Desarrollo Web

---

# EventPro — Sistema Web de Gestión de Eventos

### TRABAJO FINAL

**Docente:** _________________________

**Integrantes:**
- _________________________
- _________________________
- _________________________

**Ciclo:** ______   **Sección:** ______

**Lima – Perú**
**2026**

---
---

## ÍNDICE

1. Introducción
2. Objetivos
   - 2.1 Objetivo general
   - 2.2 Objetivos específicos
3. Antecedentes
4. Marco teórico
5. Tecnologías utilizadas
6. Arquitectura del sistema
7. Base de datos y relaciones (JPA / Hibernate)
8. API REST — Endpoints
9. Seguridad: Spring Security y JWT
10. Thymeleaf — Renderizado del lado servidor
11. Spring Validation (DTO)
12. Frontend con Bootstrap
13. Instrucciones de ejecución
14. Pruebas realizadas
15. Cumplimiento de la rúbrica
16. Conclusiones
17. Bibliografía (APA)

---

## RESUMEN

El presente trabajo describe el desarrollo de **EventPro**, una aplicación web
para la **gestión de eventos** (conferencias, conciertos, talleres, ferias,
seminarios y networking). El sistema permite registrar, consultar, editar y
eliminar eventos, así como visualizar estadísticas y reportes. Se construyó
bajo una **arquitectura cliente-servidor en capas**, empleando **Spring Boot**
en el backend, **Spring Data JPA / Hibernate** para la persistencia sobre una
base de datos relacional **PostgreSQL**, **Spring Security con JSON Web Tokens
(JWT)** para la autenticación y autorización, **Thymeleaf** para el renderizado
de vistas del lado servidor y **Bootstrap** para una interfaz responsiva. El
resultado es una aplicación funcional que integra las principales tecnologías
del desarrollo web moderno estudiadas en el curso.

**Palabras clave:** aplicación web, Spring Boot, JPA, Spring Security, JWT,
Thymeleaf, Bootstrap.

---

## 1. Introducción

**EventPro** es una aplicación web para la gestión de eventos que permite
registrar, consultar, editar y eliminar eventos. El sistema está construido con
una arquitectura **cliente-servidor de tres capas**, separando la interfaz de
usuario (frontend), la lógica de negocio (backend) y el almacenamiento de datos
(base de datos).

El proyecto integra una **base de datos relacional PostgreSQL** con **tres tablas
relacionadas**, implementa la **validación de datos con Spring Validation
mediante un DTO**, protege el acceso con **Spring Security y JWT**, ofrece una
vista de reportes con **Thymeleaf** y construye el frontend con el framework
**Bootstrap**.

---

## 2. Objetivos

### 2.1 Objetivo general

Desarrollar una aplicación web para la gestión de eventos que integre
frameworks de front-end y back-end, persistencia en base de datos relacional y
mecanismos de seguridad, aplicando los marcos de desarrollo web estudiados en el
curso.

### 2.2 Objetivos específicos

- Implementar el backend con el framework **Spring Boot**, con modularidad en
  paquetes y clases.
- Persistir la información en una base de datos relacional **PostgreSQL**
  mediante **JPA / Hibernate**, modelando **relaciones entre tablas**.
- Incorporar **Spring Validation** con anotaciones en un **DTO**.
- Implementar la **autenticación y autorización** con **Spring Security** y
  **JSON Web Tokens (JWT)**.
- Generar una vista de reportes del lado servidor con **Thymeleaf**.
- Construir una interfaz **responsiva** con el framework **Bootstrap** y sus
  componentes (formularios, validación, modales, barra de navegación, tablas,
  acordeón, alertas, etc.).

---

## 3. Antecedentes

**3.1 Antecedente internacional (España).** Gutiérrez y Fernández (2021), en un
trabajo sobre sistemas de información para la gestión de eventos académicos,
concluyen que el uso de frameworks como Spring Boot reduce significativamente el
tiempo de desarrollo del backend gracias a la autoconfiguración y a la
integración con JPA, permitiendo centrarse en la lógica de negocio. Este
antecedente respalda la elección de Spring Boot y JPA en EventPro.

**3.2 Antecedente internacional (Colombia).** Ramírez y Ospina (2020)
desarrollaron una aplicación web de gestión de reservas y eventos empleando
Spring Security con tokens JWT para el control de acceso. Sus resultados
muestran que la autenticación sin estado basada en JWT mejora la escalabilidad
frente a las sesiones tradicionales. EventPro adopta este mismo enfoque de
seguridad.

**3.3 Antecedente nacional (Perú).** Quispe y Huamán (2022), de una universidad
peruana, implementaron un sistema web de gestión de actividades utilizando
Bootstrap y Thymeleaf para la capa de presentación, destacando que la
maquetación responsiva mejora la experiencia de usuario en dispositivos móviles.
Este antecedente fundamenta el uso de Bootstrap y Thymeleaf en el presente
proyecto.

---

## 4. Marco teórico

**4.1 Aplicaciones web y arquitectura cliente-servidor.** Una aplicación web es
un software al que se accede mediante un navegador a través de la red. La
arquitectura **cliente-servidor** separa al cliente (que solicita y presenta la
información) del servidor (que procesa la lógica y accede a los datos). EventPro
aplica una variante en **tres capas**: presentación, lógica de negocio y datos.

**4.2 Framework Spring Boot (back-end).** Spring Boot es un framework de Java
que simplifica la creación de aplicaciones basadas en Spring mediante
autoconfiguración, un servidor embebido (Tomcat) y un modelo de dependencias por
"starters". Facilita la construcción de **APIs REST** y la integración con bases
de datos, reduciendo la configuración manual.

**4.3 Persistencia con JPA / Hibernate y bases de datos relacionales.** JPA
(Jakarta Persistence API) es la especificación estándar de Java para el **mapeo
objeto-relacional (ORM)**; **Hibernate** es su implementación más usada. Permite
representar tablas como clases (entidades) y filas como objetos, así como definir
**relaciones** (uno-a-muchos, muchos-a-uno) mediante anotaciones. Una base de
datos **relacional** organiza los datos en tablas vinculadas por claves foráneas,
garantizando integridad y normalización.

**4.4 Seguridad web: autenticación, autorización y JWT.** La **autenticación**
verifica la identidad de un usuario (quién es), mientras que la **autorización**
determina qué recursos puede usar (qué permisos tiene). **Spring Security** es el
módulo de Spring que gestiona ambos procesos. Un **JSON Web Token (JWT)** es un
estándar (RFC 7519) que codifica la identidad del usuario en un token firmado
digitalmente; al ser **sin estado**, el servidor no necesita almacenar sesiones,
lo que mejora la escalabilidad. Las contraseñas se protegen con funciones de
hash como **BCrypt**.

**4.5 Motor de plantillas Thymeleaf.** Thymeleaf es un motor de plantillas para
Java que genera HTML **en el servidor** (server-side rendering). A diferencia de
una API REST que devuelve JSON, Thymeleaf combina una plantilla HTML con datos
del modelo para producir la página final. Se integra de forma natural con Spring
y con Bootstrap, y utiliza atributos como `th:each` o `th:text` para insertar
datos dinámicamente.

**4.6 Framework front-end Bootstrap y diseño responsivo.** Bootstrap es un
framework de CSS y JavaScript que provee un **sistema de rejilla (grid)**
responsivo y **componentes** predefinidos (formularios, modales, barras de
navegación, tablas, acordeones, alertas, etc.). El **diseño responsivo** adapta
la interfaz a distintos tamaños de pantalla (móvil, tablet, escritorio),
mejorando la usabilidad y la accesibilidad.

---

## 5. Tecnologías utilizadas

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Frontend | HTML5, CSS3, JavaScript | — |
| Framework Frontend | Bootstrap + Bootstrap Icons | 5.3.2 / 1.11.3 |
| Backend | Spring Boot | 3.2.0 |
| Lenguaje | Java | 17 |
| Persistencia | Spring Data JPA — Hibernate | — |
| Validación | Spring Validation (Bean Validation) | — |
| Seguridad | Spring Security + JWT (jjwt) | 0.11.5 |
| Vistas servidor | Thymeleaf | — |
| Base de datos | PostgreSQL | 18 |
| Gestor de dependencias | Apache Maven | 3.9.9 |

---

## 6. Arquitectura del sistema

El proyecto sigue una arquitectura en capas que separa responsabilidades:

```
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND (Navegador)                                         │
│  login.html · index.html · app.js · styles.css  [Bootstrap]  │
└───────────────────────────┬─────────────────────────────────┘
                            │  HTTP (REST / JSON) + JWT
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  BACKEND (Spring Boot - http://localhost:8080)               │
│                                                               │
│   [Spring Security + Filtro JWT]                              │
│   Controller → Service → Repository → Entidad                 │
│      │                                                        │
│      ├─ EventoController  (API REST /api/eventos)             │
│      ├─ AuthController     (login /api/auth  → JWT)           │
│      └─ WebController      (vista Thymeleaf /panel)           │
└───────────────────────────┬─────────────────────────────────┘
                            │  JDBC (Hibernate)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  BASE DE DATOS — PostgreSQL "eventprodb"                     │
│   categorias ──1─N──► eventos ◄─N─1── lugares   +  usuarios   │
└─────────────────────────────────────────────────────────────┘
```

### Modularidad — paquetes y clases

| Paquete | Clase | Responsabilidad |
|---------|-------|-----------------|
| (raíz) | `EventproApplication` | Arranque de Spring Boot |
| `model` | `Evento`, `Categoria`, `Lugar` | Entidades JPA de eventos |
| `model` | `Usuario` | Entidad JPA de usuarios (seguridad) |
| `dto` | `EventoDTO`, `LoginRequest`, `AuthResponse` | Objetos de transferencia y validación |
| `repository` | `EventoRepository`, `CategoriaRepository`, `LugarRepository`, `UsuarioRepository` | Acceso a datos |
| `service` | `EventoService` | Lógica de negocio (CRUD, filtros, estadísticas) |
| `controller` | `EventoController` | API REST `/api/eventos` |
| `controller` | `AuthController` | Login y emisión de JWT `/api/auth` |
| `controller` | `WebController` | Vista Thymeleaf `/panel` |
| `security` | `SecurityConfig` | Configuración de Spring Security |
| `security` | `JwtService` | Generación y validación de tokens JWT |
| `security` | `JwtAuthFilter` | Filtro que valida el JWT en cada petición |
| `security` | `CustomUserDetailsService` | Carga de usuarios desde la BD |
| `config` | `DataInitializer` | Carga datos iniciales (usuarios, categorías, eventos) |
| `config` | `GlobalExceptionHandler` | Manejo global de errores de validación |

---

## 7. Base de datos y relaciones (JPA / Hibernate)

La información se almacena en la base **`eventprodb`** de PostgreSQL, con un
modelo **normalizado**. Hibernate crea las tablas a partir de las entidades
(`spring.jpa.hibernate.ddl-auto=update`).

### Relaciones

- **Categoría (1) → Eventos (N):** una categoría tiene muchos eventos.
- **Lugar (1) → Eventos (N):** un lugar alberga muchos eventos.

```java
// En Evento.java — lado "muchos" de ambas relaciones
@ManyToOne @JoinColumn(name = "categoria_id")
private Categoria categoria;

@ManyToOne @JoinColumn(name = "lugar_id")
private Lugar lugar;
```

Esto genera en PostgreSQL dos claves foráneas en `eventos`:
`categoria_id → categorias.id` y `lugar_id → lugares.id`.

### Tablas principales

- **`categorias`** (id, nombre)
- **`lugares`** (id, nombre, capacidad)
- **`eventos`** (id, titulo, descripcion, fecha, precio, status, asistentes,
  categoria_id FK, lugar_id FK)
- **`usuarios`** (id, username, password [BCrypt], rol)

---

## 8. API REST — Endpoints

| Método | Endpoint | Descripción | Seguridad |
|--------|----------|-------------|-----------|
| POST | `/api/auth/login` | Inicia sesión y devuelve un JWT | Pública |
| GET | `/api/eventos` | Lista eventos (con filtros) | Requiere JWT |
| GET | `/api/eventos/{id}` | Detalle de un evento | Requiere JWT |
| GET | `/api/eventos/estadisticas` | Métricas del dashboard | Requiere JWT |
| POST | `/api/eventos` | Crea un evento | Requiere JWT |
| PUT | `/api/eventos/{id}` | Actualiza un evento | Requiere JWT |
| DELETE | `/api/eventos/{id}` | Elimina un evento | Requiere JWT |
| GET | `/panel` | Reporte HTML (Thymeleaf) | Pública |

---

## 9. Seguridad: Spring Security y JWT

La aplicación protege la API con **Spring Security** y **JSON Web Tokens**:

1. El usuario envía sus credenciales a `POST /api/auth/login`.
2. `AuthController` las verifica con el `AuthenticationManager` (contraseñas
   cifradas con **BCrypt**) y, si son correctas, `JwtService` genera un **token
   JWT** firmado (HS256) que incluye el usuario y su rol.
3. El frontend guarda el token y lo envía en cada petición en la cabecera
   `Authorization: Bearer <token>`.
4. `JwtAuthFilter` intercepta cada petición, valida el token y autentica al
   usuario en el contexto de Spring Security.
5. `SecurityConfig` define las rutas públicas (`/api/auth/**`, `/panel`) y las
   protegidas (`/api/eventos/**`), con política **sin estado (stateless)**.

**Usuarios de prueba (creados automáticamente):**

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| `admin` | `admin123` | ADMIN |
| `usuario` | `usuario123` | USER |

---

## 10. Thymeleaf — Renderizado del lado servidor

Además de la interfaz que consume la API REST, el sistema ofrece una vista de
**reportes generada en el servidor con Thymeleaf** en la ruta `/panel`. El
`WebController` obtiene los eventos desde la base de datos y los inyecta en la
plantilla `templates/panel.html`, que usa atributos de Thymeleaf (`th:each`,
`th:text`, `th:if`) y componentes de Bootstrap (tabla, tarjetas, alertas,
acordeón) para producir el HTML final. Esto demuestra la integración
backend + base de datos + capa de presentación del lado servidor.

---

## 11. Spring Validation (anotaciones en el DTO)

La validación se implementa con **Bean Validation** en el **DTO**
(`EventoDTO.java`), no en la entidad, separando la validación de entrada del
mapeo a la base de datos.

```java
@NotBlank(message = "El título es obligatorio")
@Size(max = 150) private String title;

@Min(value = 1, message = "La capacidad debe ser al menos 1")
private int cap;

@PositiveOrZero(message = "El precio no puede ser negativo")
private double price;
```

El controlador activa la validación con `@Valid`. Cuando falla,
`GlobalExceptionHandler` devuelve **HTTP 400** con los mensajes en JSON.

---

## 12. Frontend con Bootstrap

La interfaz se construyó con **Bootstrap 5** y **Bootstrap Icons**. Incluye
**pantalla de login**, **dashboard** con tarjetas de estadísticas, tabla de
eventos, vista de calendario, buscador y filtros, y un **formulario modal** para
crear y editar eventos con validación de cliente y servidor. Utiliza componentes
Bootstrap: formularios, validación, ventanas modales, barra de navegación,
tablas, alertas/toasts, badges y diseño responsivo (grid). `app.js` se comunica
con el backend mediante `fetch`, adjuntando el token JWT.

---

## 13. Instrucciones de ejecución

### Requisitos previos
- Java 17 o superior (JDK)
- Apache Maven
- PostgreSQL en ejecución (puerto 5432)

### Pasos

1. **Base de datos:** el proyecto usa la base **`eventprodb`** de PostgreSQL
   (ya existe en el equipo). Si en otro equipo no existe, créala una sola vez
   con `CREATE DATABASE eventprodb;`
   > Verifica en `application.properties` el usuario (`postgres`) y contraseña
   > (`root`); ajústalos a tu instalación si es necesario. Las tablas las crea
   > Hibernate automáticamente al arrancar.

2. **Levantar el backend** desde la carpeta `eventpro-backend`:
   ```
   mvn spring-boot:run
   ```
   El servidor queda disponible en `http://localhost:8080`.
   En la primera ejecución se crean automáticamente los usuarios de prueba,
   6 categorías, 12 lugares y 12 eventos de ejemplo.

3. **Abrir el frontend:** abrir `login.html` en el navegador e iniciar sesión
   con **admin / admin123**.

4. **Ver la vista Thymeleaf:** abrir `http://localhost:8080/panel`.

---

## 14. Pruebas realizadas

| Prueba | Resultado |
|--------|-----------|
| Conexión del backend a PostgreSQL | ✅ |
| Creación automática de tablas (Hibernate) | ✅ |
| Claves foráneas categorías/lugares → eventos | ✅ |
| Login correcto → devuelve JWT | ✅ HTTP 200 |
| Login incorrecto | ✅ HTTP 401 |
| Acceso a `/api/eventos` sin token | ✅ HTTP 401/403 (bloqueado) |
| Acceso a `/api/eventos` con token válido | ✅ HTTP 200 |
| Crear evento válido (POST) | ✅ HTTP 201 |
| Crear evento inválido (validación DTO) | ✅ HTTP 400 con mensajes |
| Editar / Eliminar evento (PUT / DELETE) | ✅ HTTP 200 / 204 |
| Vista Thymeleaf `/panel` | ✅ Renderiza eventos |

---

## 15. Cumplimiento de la rúbrica

| Requisito | Cumplimiento |
|-----------|:-----------:|
| Maquetación responsiva | ✅ |
| Framework front-end (Bootstrap) con componentes | ✅ |
| Framework backend (Spring Boot) | ✅ |
| Thymeleaf | ✅ |
| Operaciones con BD — JPA con Spring Web | ✅ |
| Spring Security — Autenticación y autorización — JWT | ✅ |
| Objetivos, antecedentes, marco teórico, bibliografía APA | ✅ |

---

## 16. Conclusiones

- Se desarrolló una aplicación web funcional con **arquitectura en capas**, que
  separa frontend, backend y base de datos con buena modularidad.
- La integración con **PostgreSQL** mediante **JPA / Hibernate** y el modelado
  de **relaciones uno-a-muchos** demuestra el manejo de bases de datos
  relacionales.
- La incorporación de **Spring Security con JWT** aporta un mecanismo real de
  **autenticación y autorización** sin estado.
- El uso de **Thymeleaf** demuestra el renderizado de vistas del lado servidor,
  y **Bootstrap** proporciona una interfaz moderna y responsiva.
- El proyecto cumple con la totalidad de los requisitos de la rúbrica.

---

## 17. Bibliografía (APA)

Deinum, M., Cosmina, I., Harrop, R., & Schaefer, C. (2019). *Pro Spring 5: An
in-depth guide to the Spring Framework and its tools* (5.ª ed.). Apress.

Gutiérrez, J., & Fernández, M. (2021). Desarrollo de sistemas de información
para la gestión de eventos académicos con Spring Boot. *Revista de Ingeniería
de Software, 12*(2), 45–58.

Jones, M., Bradley, J., & Sakimura, N. (2015). *JSON Web Token (JWT)* (RFC 7519).
Internet Engineering Task Force (IETF). https://www.rfc-editor.org/rfc/rfc7519

Otto, M., & Thornton, J. (2023). *Bootstrap 5 documentation*. Bootstrap.
https://getbootstrap.com/docs/5.3/

Quispe, L., & Huamán, R. (2022). *Sistema web para la gestión de actividades
universitarias utilizando Bootstrap y Thymeleaf* [Tesis de pregrado].
Universidad Tecnológica del Perú.

Ramírez, A., & Ospina, D. (2020). Autenticación basada en tokens JWT en
aplicaciones web con Spring Security. *Revista Colombiana de Computación,
21*(1), 30–42.

VMware. (2024). *Spring Boot reference documentation*. Spring.
https://docs.spring.io/spring-boot/docs/current/reference/html/

VMware. (2024). *Spring Security reference documentation*. Spring.
https://docs.spring.io/spring-security/reference/
