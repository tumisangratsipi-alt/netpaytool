export const EMAIL_CAPTURE_SITE = "netpaytool";

export interface EmailCapturePayload {
  email: string;
  site: string;
  path: string;
}

export function normalizeCapturePath(path: string | undefined): string {
  if (!path || !path.startsWith("/")) return "/";
  return path;
}

export function isValidEmail(email: string): boolean {
  return Boolean(email && email.includes("@") && email.trim().length >= 5);
}
