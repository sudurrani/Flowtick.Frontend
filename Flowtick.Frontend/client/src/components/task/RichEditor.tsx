import { useState } from 'react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import type { Editor } from '@tiptap/react'
import type { EditorView } from '@tiptap/pm/view'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { cx } from '../../lib/format'
import { toHtml } from '../../lib/richText'
import './rich-editor.css'
import './rich-text.css'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export interface RichEditorProps {
  /** Starting content: HTML, or plain text (it is turned into paragraphs). */
  value: string
  /** Called with the HTML on every change. */
  onChange?: (html: string) => void
  placeholder?: string
  /** Shorter box for the comment composer. */
  compact?: boolean
  autoFocus?: boolean
  /** Accessible name of the editing area. */
  label: string
  /**
   * Uploads an image and resolves to its address. Without it (or when it gives no address) the image is embedded
   * in the HTML as data, as before.
   */
  onUploadImage?: (file: File) => Promise<string>
}

const toDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

const imagesIn = (list: FileList | null | undefined) => Array.from(list ?? []).filter((f) => f.type.startsWith('image/'))

function ToolButton({ icon, label, active, disabled, onClick }: { icon: string; label: string; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={cx('rte__btn', active && 'is-on')}
      title={label}
      aria-label={label}
      aria-pressed={active ?? undefined}
      disabled={disabled}
      // Keeps the text selection in the editor while the button is pressed.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <i className={cx('bi', icon)} aria-hidden="true" />
    </button>
  )
}

function Toolbar({ editor, onPickImage, onLink }: { editor: Editor | null; onPickImage: (files: File[]) => void; onLink: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            underline: e.isActive('underline'),
            strike: e.isActive('strike'),
            h2: e.isActive('heading', { level: 2 }),
            h3: e.isActive('heading', { level: 3 }),
            bullet: e.isActive('bulletList'),
            ordered: e.isActive('orderedList'),
            quote: e.isActive('blockquote'),
            code: e.isActive('code'),
            codeBlock: e.isActive('codeBlock'),
            link: e.isActive('link'),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
          }
        : null,
  })
  if (!editor || !s) return <div className="rte__toolbar" aria-hidden="true" />
  const run = () => editor.chain().focus()

  return (
    <div className="rte__toolbar" role="toolbar" aria-label="Text formatting">
      <ToolButton icon="bi-type-bold" label="Bold" active={s.bold} onClick={() => run().toggleBold().run()} />
      <ToolButton icon="bi-type-italic" label="Italic" active={s.italic} onClick={() => run().toggleItalic().run()} />
      <ToolButton icon="bi-type-underline" label="Underline" active={s.underline} onClick={() => run().toggleUnderline().run()} />
      <ToolButton icon="bi-type-strikethrough" label="Strikethrough" active={s.strike} onClick={() => run().toggleStrike().run()} />
      <span className="rte__sep" aria-hidden="true" />
      <ToolButton icon="bi-type-h2" label="Heading" active={s.h2} onClick={() => run().toggleHeading({ level: 2 }).run()} />
      <ToolButton icon="bi-type-h3" label="Sub-heading" active={s.h3} onClick={() => run().toggleHeading({ level: 3 }).run()} />
      <span className="rte__sep" aria-hidden="true" />
      <ToolButton icon="bi-list-ul" label="Bulleted list" active={s.bullet} onClick={() => run().toggleBulletList().run()} />
      <ToolButton icon="bi-list-ol" label="Numbered list" active={s.ordered} onClick={() => run().toggleOrderedList().run()} />
      <ToolButton icon="bi-quote" label="Quote" active={s.quote} onClick={() => run().toggleBlockquote().run()} />
      <span className="rte__sep" aria-hidden="true" />
      <ToolButton icon="bi-code-slash" label="Inline code" active={s.code} onClick={() => run().toggleCode().run()} />
      <ToolButton icon="bi-code-square" label="Code block" active={s.codeBlock} onClick={() => run().toggleCodeBlock().run()} />
      <ToolButton icon="bi-link-45deg" label="Link" active={s.link} onClick={onLink} />
      <label className="rte__btn" title="Insert image" onMouseDown={(e) => e.preventDefault()}>
        <i className="bi bi-image" aria-hidden="true" />
        <span className="visually-hidden">Insert image</span>
        <input
          type="file"
          accept="image/*"
          multiple
          className="visually-hidden"
          onChange={(e) => {
            onPickImage(imagesIn(e.target.files))
            e.target.value = ''
          }}
        />
      </label>
      <span className="rte__spacer" />
      <ToolButton icon="bi-arrow-counterclockwise" label="Undo" disabled={!s.canUndo} onClick={() => run().undo().run()} />
      <ToolButton icon="bi-arrow-clockwise" label="Redo" disabled={!s.canRedo} onClick={() => run().redo().run()} />
    </div>
  )
}

// Rich-text editor (TipTap, MIT licence) for the task description and comments. Images can be pasted
// (a screenshot or a copied image), dropped in or picked from the toolbar; they show in the text
// at once. With `onUploadImage` (task page) each image is uploaded to the task's attachments and linked by address.
export default function RichEditor({ value, onChange, placeholder = 'Write something…', compact, autoFocus, label, onUploadImage }: RichEditorProps) {
  const [notice, setNotice] = useState<string | null>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  async function insertImages(view: EditorView, files: File[], at?: number) {
    let pos = at
    for (const file of files) {
      if (file.size > MAX_IMAGE_BYTES) {
        setNotice(`"${file.name}" is larger than 5 MB, so it was not added.`)
        continue
      }
      try {
        if (onUploadImage) setNotice(`Uploading "${file.name || 'image'}"…`)
        const uploaded = onUploadImage ? await onUploadImage(file).catch(() => '') : ''
        const src = uploaded || (await toDataUrl(file))
        const node = view.state.schema.nodes.image.create({ src, alt: file.name || 'Pasted image' })
        const tr = view.state.tr
        if (pos === undefined) tr.replaceSelectionWith(node)
        else {
          tr.insert(pos, node)
          pos += node.nodeSize
        }
        view.dispatch(tr)
        setNotice(null)
      } catch {
        setNotice(`Could not read "${file.name}".`)
      }
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    autofocus: autoFocus ? 'end' : false,
    content: toHtml(value),
    extensions: [
      StarterKit.configure({ link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' } } }),
      Image.configure({ allowBase64: true }),
      Placeholder.configure({ placeholder }),
    ],
    editorProps: {
      attributes: { class: 'rte__prose', role: 'textbox', 'aria-multiline': 'true', 'aria-label': label },
      handlePaste: (view, event) => {
        const files = imagesIn(event.clipboardData?.files)
        // A screenshot or a copied image has no text with it; copied text (even from Word) does.
        if (files.length === 0 || (event.clipboardData?.getData('text/plain') ?? '').trim() !== '') return false
        event.preventDefault()
        void insertImages(view, files)
        return true
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = imagesIn(event.dataTransfer?.files)
        if (moved || files.length === 0) return false
        event.preventDefault()
        void insertImages(view, files, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos)
        return true
      },
    },
    onUpdate: ({ editor: e }) => onChange?.(e.getHTML()),
  })

  function openLink() {
    if (!editor) return
    setLinkUrl((editor.getAttributes('link').href as string | undefined) ?? '')
    setLinkOpen(true)
  }

  function applyLink() {
    if (!editor) return
    const url = linkUrl.trim()
    if (url === '') editor.chain().focus().extendMarkRange('link').unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: /^(https?:|mailto:)/i.test(url) ? url : `https://${url}` }).run()
    setLinkOpen(false)
  }

  return (
    <div className={cx('rte', compact && 'rte--compact')}>
      <Toolbar editor={editor} onPickImage={(files) => editor && void insertImages(editor.view, files)} onLink={openLink} />
      {linkOpen && (
        <div className="rte__link">
          <i className="bi bi-link-45deg" aria-hidden="true" />
          <input
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                applyLink()
              } else if (e.key === 'Escape') {
                e.stopPropagation()
                setLinkOpen(false)
              }
            }}
            placeholder="Paste or type a link, e.g. https://example.com"
            aria-label="Link address"
            autoFocus
          />
          <button type="button" className="bd-quick__btn is-primary" onClick={applyLink}>
            {linkUrl.trim() === '' ? 'Remove link' : 'Apply'}
          </button>
          <button type="button" className="bd-quick__btn" onClick={() => setLinkOpen(false)}>
            Cancel
          </button>
        </div>
      )}
      <EditorContent editor={editor} className="rte__content" />
      {notice && (
        <p className="rte__notice" role="alert">
          <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" /> {notice}
          <button type="button" className="rte__x" onClick={() => setNotice(null)} aria-label="Dismiss message">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </p>
      )}
    </div>
  )
}
