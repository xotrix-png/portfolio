"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import type { ContactCopy } from "@/content/contact";
import { EMAIL } from "@/content/links";
import styles from "./Contact.module.css";

export type Brief = {
  name: string;
  contact: string;
  project: string;
};

/**
 * Opens the visitor's mail app. Replace this function when a
 * submission endpoint exists — callers stay the same.
 */
export function deliverBrief(brief: Brief, t: ContactCopy) {
  const who = brief.name.replace(/[\r\n]+/g, " ").trim();
  const subject = `${t.briefFrom} ${who}`.trim();
  const body = [
    `${t.fieldName}\n${brief.name.trim()}`,
    `${t.fieldContact}\n${brief.contact.trim()}`,
    `${t.fieldAbout}\n${brief.project.trim()}`,
  ].join("\n\n");
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

type Status = "idle" | "error" | "success";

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
  const contactRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const brief: Brief = {
      name: String(data.get("name") ?? ""),
      contact: String(data.get("contact") ?? ""),
      project: String(data.get("project") ?? ""),
    };
    if (!brief.contact.trim()) {
      setStatus("error");
      contactRef.current?.focus();
      return;
    }
    deliverBrief(brief, t);
    setStatus("success");
  }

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
          className={styles.field}
          id={nameId}
          name="name"
          type="text"
          autoComplete="off"
          spellCheck={false}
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
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? statusId : undefined}
          onChange={() => {
            if (status === "error") setStatus("idle");
          }}
        />
      </div>
      <div className={styles.row} data-reveal="">
        <label className={styles.lab} htmlFor={aboutId}>
          {t.fieldAbout}
        </label>
        <textarea
          className={styles.field}
          id={aboutId}
          name="project"
          autoComplete="off"
        />
      </div>
      <button type="submit" className={`${styles.submit} ${styles.nudge}`} data-reveal="">
        <b className={styles.slash} aria-hidden="true">
          /
        </b>
        {t.submit}
        <span className={styles.arrow} aria-hidden="true">
          ↗
        </span>
      </button>
      <p id={statusId} className={styles.status} role="status" aria-live="polite">
        {status === "success" ? t.success : status === "error" ? t.error : null}
      </p>
    </form>
  );
}
