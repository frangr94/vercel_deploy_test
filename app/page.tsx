"use client";

import { FormEvent, useState } from "react";

type SubmissionState = {
  message: string;
  success: boolean;
} | null;

export default function Home() {
  const [submission, setSubmission] = useState<SubmissionState>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmission(null);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
        }),
      });
      const result = (await response.json()) as {
        message?: string;
        saved?: boolean;
      };

      setSubmission({
        message:
          result.message ??
          (response.ok
            ? "Mensaje enviado."
            : "No se pudo procesar el mensaje. Inténtalo de nuevo."),
        success: response.ok || result.saved === true,
      });

      if (response.ok) {
        form.reset();
      }
    } catch {
      setSubmission({
        message: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
        success: false,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page">
      <section className="card" aria-labelledby="page-title">
        <p className="eyebrow">DEMO DE DESPLIEGUE</p>
        <h1 id="page-title">Ponte en contacto</h1>
        <p className="intro">
          Este formulario guarda tu mensaje en Supabase y envía una notificación
          por correo con Resend.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Nombre</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
          />

          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />

          <label htmlFor="message">Mensaje</label>
          <textarea
            id="message"
            name="message"
            rows={5}
            maxLength={5000}
            required
          />

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Enviando..." : "Enviar mensaje"}
          </button>
        </form>

        {submission && (
          <p
            className={`feedback ${submission.success ? "success" : "error"}`}
            role="status"
          >
            {submission.message}
          </p>
        )}
      </section>
    </main>
  );
}
