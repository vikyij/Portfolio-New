/**
 * Converts arbitrary text into a URL-safe, lowercase slug.
 *
 * Steps applied in order:
 *  1. Lowercase the string
 *  2. Replace spaces and non-alphanumeric characters with hyphens
 *  3. Strip any characters that are not alphanumeric or hyphens
 *  4. Collapse consecutive hyphens into a single hyphen
 *  5. Trim leading/trailing hyphens
 *
 * Examples:
 *   slugify("RAG Pipeline")      → "rag-pipeline"
 *   slugify("AI/ML Researcher")  → "ai-ml-researcher"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s\W]+/g, '-')   // spaces and non-word chars → hyphen
    .replace(/[^a-z0-9-]/g, '') // strip anything still not alphanumeric/hyphen
    .replace(/-{2,}/g, '-')     // collapse consecutive hyphens
    .replace(/^-+|-+$/g, '');   // trim leading/trailing hyphens
}
