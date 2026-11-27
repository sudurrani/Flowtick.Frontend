// Helpers for the rich-text fields (task description and comments), which are stored as HTML.

const ALLOWED = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'STRIKE', 'CODE', 'PRE', 'BLOCKQUOTE', 'UL', 'OL', 'LI', 'H1', 'H2', 'H3', 'HR', 'A', 'IMG'])
// Removed together with everything inside them (other unknown tags are only unwrapped).
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'TEMPLATE', 'NOSCRIPT', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'LINK', 'META'])
const SAFE_LINK = /^(https?:|mailto:)/i
const SAFE_IMAGE = /^(data:image\/(png|jpe?g|gif|webp);base64,|https?:|blob:)/i

function clean(parent: Node) {
  for (const child of Array.from(parent.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) continue
    if (child.nodeType !== Node.ELEMENT_NODE) {
      child.remove()
      continue
    }
    const el = child as Element
    const tag = el.tagName.toUpperCase()
    if (DROP.has(tag)) {
      el.remove()
      continue
    }
    if (!ALLOWED.has(tag)) {
      clean(el)
      el.replaceWith(...Array.from(el.childNodes))
      continue
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase()
      const keep = (tag === 'A' && (name === 'href' || name === 'title')) || (tag === 'IMG' && (name === 'src' || name === 'alt' || name === 'title'))
      if (!keep) el.removeAttribute(attr.name)
    }
    if (tag === 'A') {
      const href = el.getAttribute('href') ?? ''
      if (SAFE_LINK.test(href)) {
        el.setAttribute('target', '_blank')
        el.setAttribute('rel', 'noopener noreferrer')
      } else {
        el.removeAttribute('href')
      }
    }
    if (tag === 'IMG' && !SAFE_IMAGE.test(el.getAttribute('src') ?? '')) {
      el.remove()
      continue
    }
    clean(el)
  }
}

/** Keeps a small set of formatting tags and safe links/images; drops scripts, handlers and the rest. */
export function sanitizeHtml(html: string): string {
  // DOMParser builds an inert document: nothing in it runs or loads.
  const doc = new DOMParser().parseFromString(html, 'text/html')
  clean(doc.body)
  return doc.body.innerHTML
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Plain text (e.g. an older description saved without markup) -> paragraphs. HTML is passed through unchanged. */
export function toHtml(text: string): string {
  if (/^\s*</.test(text)) return text
  return text
    .split(/\n{2,}/)
    .filter((p) => p.trim() !== '')
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('')
}

/** True when the HTML has no text and no image. */
export function isEmptyHtml(html: string): boolean {
  if (/<img\b/i.test(html)) return false
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() === ''
}
