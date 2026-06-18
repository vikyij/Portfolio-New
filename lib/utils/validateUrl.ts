/**
 * Validates that a URL string starts with http:// or https://.
 * Returns false for undefined, empty strings, or strings that don't
 * match the expected pattern — used to guard link rendering in
 * ProjectCard, WritingSection, and ContactSection.
 */
export function validateUrl(url: string | undefined): boolean {
  if (!url) return false;
  return /^https?:\/\/.+/.test(url);
}
