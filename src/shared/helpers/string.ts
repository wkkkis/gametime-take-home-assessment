// Escapes </script> in string values so JSON-LD can never break out of the tag.

export function jsonLd(obj: object): string {
	return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
}
