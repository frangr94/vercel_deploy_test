import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export const runtime = "nodejs";

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export async function POST(request: Request) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendApiKey = process.env.RESEND_API_KEY;
  const resendFromEmail = process.env.RESEND_FROM_EMAIL;
  const contactToEmail = process.env.CONTACT_TO_EMAIL;

  if (
    !supabaseUrl ||
    !supabaseServiceRoleKey ||
    !resendApiKey ||
    !resendFromEmail ||
    !contactToEmail
  ) {
    console.error("Contact form integrations are not fully configured.");
    return Response.json(
      { message: "El formulario no está configurado correctamente." },
      { status: 500 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { message: "La solicitud no es válida." },
      { status: 400 },
    );
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return Response.json(
      { message: "La solicitud no es válida." },
      { status: 400 },
    );
  }

  const contactPayload = payload as ContactPayload;
  const name =
    typeof contactPayload.name === "string" ? contactPayload.name.trim() : "";
  const email =
    typeof contactPayload.email === "string"
      ? contactPayload.email.trim()
      : "";
  const message =
    typeof contactPayload.message === "string"
      ? contactPayload.message.trim()
      : "";

  if (
    name.length === 0 ||
    name.length > 100 ||
    !isValidEmail(email) ||
    message.length === 0 ||
    message.length > 5000
  ) {
    return Response.json(
      { message: "Revisa los datos: hay campos vacíos o demasiado largos." },
      { status: 400 },
    );
  }

  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let insertError: { message: string } | null;
  try {
    const result = await supabase
      .from("contact_messages")
      .insert({ name, email, message });
    insertError = result.error;
  } catch (error) {
    console.error("Could not save contact message:", error);
    return Response.json(
      { message: "No se pudo guardar el mensaje. Inténtalo de nuevo." },
      { status: 500 },
    );
  }

  if (insertError) {
    console.error("Could not save contact message:", insertError.message);
    return Response.json(
      { message: "No se pudo guardar el mensaje. Inténtalo de nuevo." },
      { status: 500 },
    );
  }

  const resend = new Resend(resendApiKey);
  let emailError: { message: string } | null;
  try {
    const result = await resend.emails.send({
      from: resendFromEmail,
      to: contactToEmail,
      replyTo: email,
      subject: `Nuevo mensaje de ${name}`,
      text: `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`,
    });
    emailError = result.error;
  } catch (error) {
    console.error("Could not send contact notification:", error);
    return Response.json(
      {
        message:
          "El mensaje quedó guardado, pero no se pudo enviar la notificación por correo.",
        saved: true,
      },
      { status: 502 },
    );
  }

  if (emailError) {
    console.error("Could not send contact notification:", emailError.message);
    return Response.json(
      {
        message:
          "El mensaje quedó guardado, pero no se pudo enviar la notificación por correo.",
        saved: true,
      },
      { status: 502 },
    );
  }

  return Response.json({ message: "¡Mensaje enviado correctamente!" });
}
