// The contact field belongs to the lead record, never to the creative brief.
// Work on a fresh parse so the original intake remains available to the owner.
export function promptInput(path: string, text: string): string {
  if (!path.endsWith('.json')) return text.trim()
  const value = JSON.parse(text)
  if (path.startsWith('01_intake/') && value) delete value.email
  return JSON.stringify(value)
}

// Notes, website evidence, retries and verification quotes can contain email
// addresses independently of the intake field. Leave social handles intact.
export function redactEmails(text: string): string {
  return text.replace(/[\p{L}\p{M}\p{N}.!#$%&'*+/=?^_`{|}~-]{1,128}(?:@|%40)[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu, '[email removed]')
}
