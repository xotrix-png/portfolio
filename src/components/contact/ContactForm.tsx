"use client";

import { useId, useRef, useState, type FormEvent, type RefObject } from "react";
import type { ContactCopy } from "@/content/contact";
import {
  HONEYPOT_FIELD,
  honeypotTripped,
  normalizeBrief,
  validateBrief,
  type BriefField,
} from "@/lib/contactFields";
import { deliverBrief } from "@/lib/deliverBrief";
import styles from "./Contact.module.css";

type Status = "idle" | "sending" | "success" | "error" | "invalid" | "badContact";

export function ContactForm({
  t,
  className,
}: {
  t: ContactCopy;
  className?: string;
}) {
  const nameId = useId();
  const contactId = useId();
  const aboutId = useId();
  const statusId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const aboutRef = useRef<HTMLTextAreaElement>(null);
  const pending = useRef(false);
  const [status, setStatus] = useState<Status>("idle");
  const [problem, setProblem] = useState<BriefField | null>(null);

  function touch() {
    if (pending.current) return;
    setStatus((current) => (current === "idle" ? current : "idle"));
    setProblem((current) => (current === null ? current : null));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);

    if (honeypotTripped(data.get(HONEYPOT_FIELD))) {
      setProblem(null);
      setStatus("success");
      form.reset();
      return;
    }

    const brief = normalizeBrief({
      name: String(data.get("name") ?? ""),
      contact: String(data.get("contact") ?? ""),
      project: String(data.get("project") ?? ""),
    });
    const verdict = validateBrief(brief);
    if (verdict) {
      setProblem(verdict.field);
      setStatus(verdict.issue === "contact" ? "badContact" : "invalid");
      fieldRef(verdict.field, nameRef, contactRef, aboutRef).current?.focus();
      return;
    }

    pending.current = true;
    setProblem(null);
    setStatus("sending");
    let ok = false;
    try {
      ok = await deliverBrief(brief);
    } finally {
      pending.current = false;
    }
    if (!form.isConnected) return;
    if (ok) {
      form.reset();
      setStatus("success");
      return;
    }
    setStatus("error");
  }

  const message =
    status === "success"
      ? t.success
      : status === "error"
        ? t.error
        : status === "invalid"
          ? t.errorFields
          : status === "badContact"
            ? t.errorContact
            : null;
  const described = message ? statusId : undefined;

  return (
    <form
      className={className ? `${styles.form} ${className}` : styles.form}
      autoComplete="off"
      noValidate
      onSubmit={onSubmit}
    >
      <div className={styles.row} data-reveal="">
        <label className={styles.lab} htmlFor={nameId}>
          {t.fieldName}
        </label>
        <input
          ref={nameRef}
          className={styles.field}
          id={nameId}
          name="name"
          type="text"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={problem === "name"}
          aria-describedby={problem === "name" ? described : undefined}
          onChange={touch}
        />
      </div>
      <div className={styles.row} data-reveal="">
        <label className={styles.lab} htmlFor={contactId}>
          {t.fieldContact}
        </label>
        <input
          ref={contactRef}
          className={styles.field}
          id={contactId}
          name="contact"
          type="text"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={problem === "contact"}
          aria-describedby={problem === "contact" ? described : undefined}
          onChange={touch}
        />
      </div>
      <div className={styles.row} data-reveal="">
        <label className={styles.lab} htmlFor={aboutId}>
          {t.fieldAbout}
        </label>
        <textarea
          ref={aboutRef}
          className={styles.field}
          id={aboutId}
          name="project"
          autoComplete="off"
          aria-invalid={problem === "project"}
          aria-describedby={problem === "project" ? described : undefined}
          onChange={touch}
        />
      </div>
      <input
        className={styles.trap}
        type="text"
        name={HONEYPOT_FIELD}
        tabIndex={-1}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-hidden="true"
        defaultValue=""
      />
      <button
        type="submit"
        className={`${styles.submit} ${styles.nudge}`}
        data-reveal=""
        disabled={status === "sending"}
        aria-busy={status === "sending"}
      >
        <b className={styles.slash} aria-hidden="true">
          /
        </b>
        {status === "sending" ? t.sending : t.submit}
        <span className={styles.arrow} aria-hidden="true">
          ↗
        </span>
      </button>
      <p id={statusId} className={styles.status} role="status" aria-live="polite">
        {status === "sending" ? <span className={styles.sr}>{t.sending}</span> : message}
      </p>
    </form>
  );
}

function fieldRef(
  field: BriefField,
  nameRef: RefObject<HTMLInputElement | null>,
  contactRef: RefObject<HTMLInputElement | null>,
  aboutRef: RefObject<HTMLTextAreaElement | null>
) {
  if (field === "name") return nameRef;
  if (field === "project") return aboutRef;
  return contactRef;
}
