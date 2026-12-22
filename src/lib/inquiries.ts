export const inquiryLimits = {
  name: 100,
  email: 254,
  phone: 32,
  subject: 160,
  message: 2500,
  website: 200,
} as const;

export type InquiryField = keyof typeof inquiryLimits;
export type Inquiry = Record<InquiryField, string>;
export type InquiryErrors = Partial<Record<InquiryField, string>>;

export function validateInquiry(inquiry: Inquiry): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!inquiry.name) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) errors.email = "Enter a valid email address.";
  if (inquiry.phone && (!/^[+0-9().\-\s]+$/.test(inquiry.phone) || inquiry.phone.replace(/\D/g, "").length < 7)) {
    errors.phone = "Enter a valid phone number or leave this field blank.";
  }
  if (!inquiry.subject) errors.subject = "Enter a subject.";
  if (inquiry.message.length < 10) errors.message = "Enter a message of at least 10 characters.";

  for (const key of Object.keys(inquiryLimits) as InquiryField[]) {
    if (inquiry[key].length > inquiryLimits[key]) errors[key] = `Use ${inquiryLimits[key]} characters or fewer.`;
  }

  return errors;
}

export function parseInquiry(body: unknown): Inquiry {
  const fields = typeof body === "object" && body !== null ? body as Record<string, unknown> : {};
  return {
    name: readField(fields.name),
    email: readField(fields.email),
    phone: readField(fields.phone),
    subject: readField(fields.subject),
    message: readField(fields.message),
    website: readField(fields.website),
  };
}

function readField(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
