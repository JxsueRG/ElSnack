# El Snack de Doña Chuy — Web + POS en GitHub + Vercel

Todo vive en un solo proyecto **Next.js** desplegado en Vercel, con base de datos **PostgreSQL** (Neon).
Ya no se necesita cPanel ni PHP.

| Ruta                | Qué es                                            |
|---------------------|---------------------------------------------------|
| `/`                 | Página pública (menú, horarios, WhatsApp)         |
| `/admin/login`      | Acceso al panel                                   |
| `/admin/dashboard`  | Ventas del día, mesas, más vendidos               |
| `/admin/mesas`      | Mapa de mesas libre/ocupada                       |
| `/admin/pos`        | Punto de venta: tomar orden, cobrar, liberar mesa |
| `/admin/ticket/ID`  | Ticket imprimible / pre-cuenta                    |
| `/admin/pedidos`    | Historial y reimpresión de tickets                |
| `/admin/menu`       | Alta/edición/ocultar productos y precios          |
| `/admin/info`       | Teléfono, horarios, dirección, redes              |
| `/admin/cuenta`     | Cambiar tu contraseña                             |

Lo que cambies en el admin (precios, horarios, teléfono) se refleja al instante en la página pública.

---

## PASO 1 — Sube el proyecto a GitHub

1. Crea un repositorio nuevo en github.com. **Recomendado: privado.**
2. En la carpeta del proyecto:

```bash
git init
git add .
git commit -m "El Snack de Doña Chuy"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/elsnack.git
git push -u origin main
```

> `.env` y `node_modules` están en `.gitignore`: tus claves nunca se suben.

## PASO 2 — Importa el proyecto en Vercel

1. vercel.com → **Add New… → Project** → elige tu repositorio.
2. Framework: **Next.js** (lo detecta solo). No cambies nada más.
3. Antes de dar *Deploy*, abre **Environment Variables** y agrega:

| Nombre        | Valor                                                       |
|---------------|-------------------------------------------------------------|
| `AUTH_SECRET` | Texto aleatorio largo. Genera uno con `openssl rand -base64 32` (o cualquier contraseña de 40+ caracteres) |

4. Da **Deploy** (la primera vez la web saldrá sin menú; falta la base de datos).

## PASO 3 — Crea la base de datos (Neon) desde Vercel

1. En tu proyecto de Vercel: **Storage → Create Database → Neon (Postgres)**.
   Elige región cercana (Estados Unidos Este suele ser la más cercana a México) y conéctala al proyecto.
   Vercel agrega solo la variable **`DATABASE_URL`**.
2. Abre la base en Neon (botón *Open in Neon* / consola) → **SQL Editor**.
3. Pega **todo** el contenido de `db/schema.sql` y ejecútalo **una sola vez**.
   Crea las tablas, el menú completo con precios, 10 mesas y el usuario inicial.
4. En Vercel → **Deployments → ⋯ → Redeploy** para que tome las variables.

> Alternativa: puedes usar Supabase u otro Postgres. Solo pon su cadena de conexión en `DATABASE_URL`
> (usa la versión *pooled / pooler* si la ofrecen).

## PASO 4 — Primer ingreso

- Entra a `https://TU-PROYECTO.vercel.app/admin/login`
- Usuario: **admin** — Contraseña: **DonaChuy2026**
- ⚠️ Ve de inmediato a **Mi cuenta** y cambia la contraseña.

## PASO 5 — Conecta tu dominio nuevo

1. Vercel → proyecto → **Settings → Domains** → agrega `tudominio.com` y `www.tudominio.com`.
2. Vercel te muestra los registros DNS exactos que debes crear en donde compraste el dominio
   (normalmente un **A** para `@` y un **CNAME** para `www`). Usa los valores que Vercel te indique.
3. Espera la propagación (minutos a horas). El certificado HTTPS se activa solo.
4. (Opcional) Agrega la variable `NEXT_PUBLIC_SITE_URL` = `https://tudominio.com` para que las vistas previas al compartir el link usen tu dominio.

El panel quedará en `https://tudominio.com/admin/login`.

---

## Probar en tu computadora (opcional)

```bash
npm install
cp .env.example .env.local     # y llena DATABASE_URL y AUTH_SECRET
npm run dev                    # http://localhost:3000
```

## Actualizar el sitio

Cambios de diseño o código: edita, haz `git push` y Vercel despliega solo.
Precios, productos y datos del negocio: desde el panel `/admin`, sin tocar código.

## Notas de seguridad

- Las sesiones usan cookie `httpOnly` firmada con `AUTH_SECRET`; dura 12 horas.
- Cada página y acción del admin vuelve a verificar la sesión (no depende solo del middleware).
- Cambia la contraseña inicial; el hash de la contraseña por defecto está en `db/schema.sql`.
- Mantén Next.js actualizado (`npm update next`) para recibir parches de seguridad.
