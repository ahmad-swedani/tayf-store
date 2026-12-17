/**
 * Structured data for a <script type="application/ld+json">. JSON.stringify
 * leaves `<` as is, so a product name or description holding `</script>`
 * would end the tag and run what follows; every `<` is written as <,
 * which JSON readers read back as `<`.
 */
export const jsonLdScript = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');
