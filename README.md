# Deploy Test

Aplicación mínima en Next.js con formulario de contacto, almacenamiento en
Supabase y notificaciones por correo con Resend.

## Requisitos

- Node.js 18.17 o superior
- Un proyecto Supabase
- Una API key de Resend

## Ejecutar localmente

1. Instala las dependencias con `npm install`.
2. Copia `.env.example` a `.env.local` y completa las variables.
3. En Supabase, abre **SQL Editor** y ejecuta [`supabase/schema.sql`](./supabase/schema.sql).
4. Ejecuta `npm run dev` y abre `http://localhost:3000`.

Variables necesarias:

| Variable | Descripción |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave `service_role` de Supabase; solo se usa en el servidor |
| `RESEND_API_KEY` | API key de Resend |
| `RESEND_FROM_EMAIL` | Remitente permitido en Resend, por ejemplo `Deploy Test <onboarding@resend.dev>` |
| `CONTACT_TO_EMAIL` | Dirección que recibirá las notificaciones |

No uses el prefijo `NEXT_PUBLIC_` en estas claves: contienen secretos del servidor.
En Resend, `onboarding@resend.dev` está limitado a pruebas; para enviar desde tu
propio dominio, verifica el dominio y configura aquí una dirección de ese dominio.

## Desplegar en Vercel

1. Sube este proyecto a un repositorio Git y selecciónalo al importar un proyecto
   nuevo en Vercel. Vercel detectará Next.js automáticamente.
2. En **Project Settings → Environment Variables**, añade las cinco variables
   anteriores para los entornos deseados.
3. En Supabase, ejecuta `supabase/schema.sql` si aún no has creado la tabla.
4. Despliega o vuelve a desplegar después de añadir las variables.

El endpoint `POST /api/contact` inserta el mensaje usando la clave de servidor y
después envía el correo. Si el envío falla, la respuesta indica que el mensaje
ya quedó guardado en Supabase.
