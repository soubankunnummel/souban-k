"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";
type Errors = Partial<Record<"name" | "email" | "message", string>>;

const field =
  "peer w-full border-0 border-b border-line bg-transparent px-0 py-3 text-base text-fg placeholder:text-muted transition-colors focus:border-fg focus:outline-none";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const next: Errors = {};
    if (data.name.trim().length < 2) next.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) next.email = "Enter a valid email address.";
    if (data.message.trim().length < 10) next.message = "Write at least 10 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus("loading");
    setServerError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Message could not be sent.");
      setStatus("success");
      form.reset();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Message could not be sent.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="flex items-start gap-4 rounded-2xl border border-line bg-bg2 p-8">
        <CheckCircle2 aria-hidden className="mt-1 shrink-0" />
        <div>
          <p className="font-display text-2xl font-semibold">Message sent.</p>
          <p className="mt-2 text-fg2">Thanks for reaching out. You&apos;ll get a reply by email.</p>
          <button onClick={() => setStatus("idle")} className="mt-5 border-b border-fg pb-0.5 text-sm font-semibold">Send another message</button>
        </div>
      </div>
    );
  }

  const Err = ({ id, text }: { id: string; text?: string }) => (text ? <p id={id} className="mt-1 text-sm text-[#B3261E]">{text}</p> : null);

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7" aria-busy={status === "loading"}>
      <div>
        <label htmlFor="name" className="label text-muted">Name</label>
        <input id="name" name="name" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby="name-err" />
        <Err id="name-err" text={errors.name} />
      </div>
      <div>
        <label htmlFor="email" className="label text-muted">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" className={field} aria-invalid={!!errors.email} aria-describedby="email-err" />
        <Err id="email-err" text={errors.email} />
      </div>
      <div>
        <label htmlFor="message" className="label text-muted">Message</label>
        <textarea id="message" name="message" rows={4} className={`${field} resize-none`} aria-invalid={!!errors.message} aria-describedby="message-err" />
        <Err id="message-err" text={errors.message} />
      </div>
      <div className="hidden" aria-hidden>
        <label>Leave empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" data-track-click="contact_submit" disabled={status === "loading"}
          className="inline-flex min-w-[10rem] items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold uppercase tracking-wide text-paper transition-all duration-300 hover:bg-accent active:scale-[0.97] disabled:opacity-60">
          {status === "loading" ? (<><Loader2 aria-hidden size={16} className="animate-spin" />Sending</>) : "Send message"}
        </button>
        <p role="alert" className="text-sm text-[#B3261E]">{status === "error" ? serverError : ""}</p>
      </div>
    </form>
  );
}
