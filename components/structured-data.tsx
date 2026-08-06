/**
 * Renders a JSON-LD block. Values are serialised with JSON.stringify and the
 * `<` escaped, so product titles cannot break out of the script tag.
 */
export const StructuredData = ({ data }: { data: Record<string, unknown> }) => {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}
