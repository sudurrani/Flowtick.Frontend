import { useState } from 'react'
import { LazyRichEditor } from '../../components/task/LazyRichEditor'
import { RichHtml } from '../../components/task/RichHtml'
import { isEmptyHtml } from '../../lib/richText'

interface DescriptionSectionProps {
  html: string
  locked: boolean
  onSave: (html: string) => void
  onUploadImage?: (file: File) => Promise<string>
}

// The description: shown as formatted text, edited in the rich-text editor with Save and Cancel
// (as the legacy page did with its Save button).
export function DescriptionSection({ html, locked, onSave, onUploadImage }: DescriptionSectionProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(html)

  function start() {
    setDraft(html)
    setEditing(true)
  }

  function save() {
    onSave(isEmptyHtml(draft) ? '' : draft)
    setEditing(false)
  }

  return (
    <section className="td-sec" aria-labelledby="td-desc-title">
      <div className="td-sec__head">
        <h3 className="td-sec__title" id="td-desc-title">
          Description
        </h3>
        {!editing && !locked && !isEmptyHtml(html) && (
          <button type="button" className="td-link" onClick={start}>
            <i className="bi bi-pencil" aria-hidden="true" /> Edit
          </button>
        )}
      </div>

      {editing ? (
        <>
          <LazyRichEditor value={draft} label="Description" placeholder="Goal, acceptance criteria, links… paste a screenshot to add it" autoFocus onChange={setDraft} onUploadImage={onUploadImage} />
          <div className="td-actions-row">
            <button type="button" className="bd-quick__btn is-primary" onClick={save}>
              Save
            </button>
            <button type="button" className="bd-quick__btn" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </>
      ) : isEmptyHtml(html) ? (
        locked ? (
          <p className="td-empty">No description.</p>
        ) : (
          <button type="button" className="td-placeholder" onClick={start}>
            <i className="bi bi-plus-lg" aria-hidden="true" /> Add a description…
          </button>
        )
      ) : (
        <RichHtml html={html} className="td-desc" />
      )}
    </section>
  )
}
