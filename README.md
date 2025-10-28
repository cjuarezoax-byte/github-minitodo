# Mini To‑Do (Supabase + HTML/CSS/JS)

Pequeño proyecto *listo para pegar* que guarda una lista de tareas en **PostgreSQL (Supabase)** con **RLS** y **Realtime**.

## 1) Crear proyecto y credenciales

1. Crea un proyecto en Supabase.
2. Ve a **Project Settings → API** y copia:
   - `Project URL` (ej. `https://xxxxxx.supabase.co`)
   - `anon public` key
3. En **Authentication → URL Configuration**, agrega como Redirect URL la URL donde abrirás `index.html` (durante pruebas, puedes abrirlo con un servidor local y usar esa URL).

## 2) Tabla y políticas (SQL)

En **SQL Editor** pega y ejecuta `supabase.sql`. Esto crea la tabla `tasks` con **Row Level Security** para que cada usuario solo vea sus propias tareas.

## 3) Configura el front

Abre `app.js` y reemplaza:
```js
const SUPABASE_URL = "https://YOUR-PROJECT-REF.supabase.co";
const SUPABASE_ANON_KEY = "YOUR-ANON-KEY";
```

## 4) Ejecutar localmente

Opción rápida con Python:
```bash
# En la carpeta del proyecto
python3 -m http.server 5500
# Abre http://localhost:5500/
```

## 5) Flujo de uso

1. Escribe tu correo y toca **Enviar magic link** (Auth por OTP de Supabase).
2. Abre el link del correo (te redirigirá de vuelta a la página).
3. Agrega tareas, márcalas como hechas, elimínalas.
4. Realtime mantiene la lista sincronizada.

## 6) Notas de seguridad

- **Nunca** expongas la service role key en el frontend, solo la `anon`.
- RLS está activo: las políticas protegen tus datos por usuario.
- Para producción añade dominios permitidos en **Auth → URL Configuration**.

¡Listo! Cualquier mejora que quieras (filtros por etiqueta, fechas, etc.) la integramos después.
