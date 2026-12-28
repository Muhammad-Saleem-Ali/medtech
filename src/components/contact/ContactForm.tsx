"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { PhoneField } from "@/components/ui/PhoneField";
import { inquiryLimits, parseInquiry, validateInquiry, type InquiryErrors, type InquiryField } from "@/lib/inquiries";

const inputs = [
  { key: "name", label: "Name", type: "text", autoComplete: "name", required: true, placeholder: "Your full name" },
  { key: "email", label: "Email", type: "email", autoComplete: "email", required: true, placeholder: "you@clinic.com" },
  { key: "phone", label: "Phone", type: "tel", autoComplete: "tel", required: false, placeholder: "Your phone number" },
  { key: "subject", label: "Subject", type: "text", required: true, placeholder: "What can we help with?" },
] as const;

export function ContactForm({ productName }: { productName?: string }) {
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState("");
  const [success, setSuccess] = useState(false);
  const [sending, setSending] = useState(false);
  const [phoneResetKey, setPhoneResetKey] = useState(0);

  function showErrors(form: HTMLFormElement, nextErrors: InquiryErrors) {
    setErrors(nextErrors);
    setStatus("Check the highlighted fields and try again.");
    const key = Object.keys(nextErrors)[0];
    const field = key === "phone" ? form.querySelector<HTMLInputElement>("#phone") : form.elements.namedItem(key);
    if (field instanceof HTMLElement) field.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const inquiry = parseInquiry(Object.fromEntries(new FormData(form)));
    const validation = validateInquiry(inquiry);
    setSuccess(false);
    setStatus("");
    if (Object.keys(validation).length) {
      showErrors(form, validation);
      return;
    }

    setErrors({});
    setSending(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(inquiry),
      });
      const data = await response.json() as { ok?: boolean; error?: string; errors?: InquiryErrors };
      if (data.errors) {
        showErrors(form, data.errors);
      } else if (!response.ok || !data.ok) {
        setStatus(data.error || "Your inquiry could not be received. Please try again.");
      } else {
        form.reset();
        setPhoneResetKey((key) => key + 1);
        setSuccess(true);
        setStatus("Your inquiry has been received.");
      }
    } catch {
      setStatus("Your inquiry could not be received. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function errorProps(key: InquiryField) {
    return { "aria-invalid": !!errors[key], "aria-describedby": errors[key] ? `${key}-error` : undefined };
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <h2>Send an inquiry</h2>
      <p className="contact-form-intro">Ask a product question, request information, or tell us what your clinic needs.</p>
      <div className="form-grid">
        {inputs.map((input) => input.key === "phone" ? (
          <PhoneField key={`phone-${phoneResetKey}`} id="phone" country="US" autoComplete="tel" required={false}
            placeholder="Your phone number" maxLength={inquiryLimits.phone}
            error={errors.phone} className="field--phone" />
        ) : (
          <div className={`field field--${input.key}`} key={input.key}>
            <label htmlFor={input.key}>{input.label} {!input.required && <span>(optional)</span>}</label>
            <input id={input.key} name={input.key} type={input.type} required={input.required}
              autoComplete={"autoComplete" in input ? input.autoComplete : undefined}
              placeholder={input.placeholder} maxLength={inquiryLimits[input.key]}
              defaultValue={input.key === "subject" && productName ? `Product inquiry: ${productName}` : undefined}
              {...errorProps(input.key)} />
            {errors[input.key] && <p className="field-error" id={`${input.key}-error`}>{errors[input.key]}</p>}
          </div>
        ))}
        <div className="field field--message">
          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" rows={6} required maxLength={inquiryLimits.message}
            placeholder="Include the product, size, or quantity you’re interested in." {...errorProps("message")} />
          {errors.message && <p className="field-error" id="message-error">{errors.message}</p>}
        </div>
        <div hidden>
          <label htmlFor="inquiry-website">Website</label>
          <input id="inquiry-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
      </div>
      <button type="submit" disabled={sending} aria-busy={sending} className="button button--primary">
        {sending ? "Sending…" : "Send Inquiry"}{sending ? <Spinner /> : <ArrowRight size={17} aria-hidden="true" />}
      </button>
      <p role="status" className={success ? "form-status form-status--success" : "form-status"}>
        {success && <CircleCheck size={19} aria-hidden="true" />}{status}
      </p>
    </form>
  );
}
