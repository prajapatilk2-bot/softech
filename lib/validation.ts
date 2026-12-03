export type EnquiryInput = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

export type EnquiryErrors = Partial<Record<keyof EnquiryInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const LIMITS = { name: 200, email: 320, phone: 50, subject: 200, message: 5000 } as const;

/** Server-side validation + normalisation for the contact form. */
export function validateEnquiry(raw: Record<string, unknown>): { data?: EnquiryInput; errors?: EnquiryErrors } {
  const str = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string).trim() : "");
  const data: EnquiryInput = {
    name: str("name"),
    email: str("email").toLowerCase(),
    phone: str("phone"),
    subject: str("subject"),
    message: str("message"),
  };
  const errors: EnquiryErrors = {};

  if (!data.name) errors.name = "Please enter your name.";
  else if (data.name.length > LIMITS.name) errors.name = `Name must be under ${LIMITS.name} characters.`;

  if (!data.email) errors.email = "Please enter your email.";
  else if (!EMAIL_RE.test(data.email) || data.email.length > LIMITS.email) errors.email = "Please enter a valid email address.";

  if (data.phone && (data.phone.length > LIMITS.phone || !/^[+\d\s().-]{5,}$/.test(data.phone)))
    errors.phone = "Please enter a valid phone number.";

  if (data.subject.length > LIMITS.subject) errors.subject = `Subject must be under ${LIMITS.subject} characters.`;

  if (!data.message) errors.message = "Please enter a message.";
  else if (data.message.length < 10) errors.message = "Message should be at least 10 characters.";
  else if (data.message.length > LIMITS.message) errors.message = `Message must be under ${LIMITS.message} characters.`;

  return Object.keys(errors).length ? { errors } : { data };
}
