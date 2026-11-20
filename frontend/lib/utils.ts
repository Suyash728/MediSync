import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind class names safely, resolving conflicts.
 * Standard shadcn/ui helper — used across every UI component.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Return `target` only if it is a same-site path, otherwise `fallback`.
 *
 * Used for post-login redirects (?redirect= on /login, ?next= on the auth
 * callback). Without this, a crafted link like /login?redirect=//evil.com or
 * ?redirect=https://evil.com would bounce a freshly-logged-in patient to an
 * attacker's look-alike site (an "open redirect").
 *
 * Allowed: "/dashboard", "/record/abc?tab=labs"
 * Rejected: "//evil.com", "/\evil.com" (browsers treat "\" like "/"),
 *           "https://evil.com", "javascript:...", "" / null
 */
export function safeRedirectPath(
  target: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!target) return fallback;
  if (!target.startsWith("/")) return fallback;
  if (target.startsWith("//") || target.startsWith("/\\")) return fallback;
  return target;
}
