import { useEffect, useRef, useState, type DragEvent } from 'react'
import { cx } from '../../lib/format'

interface Attachment {
  id: number
  name: string
  size: number
  /** Preview address for images added in this session. */
  url?: string
  time: string
}

const MAX_BYTES = 10 * 1024 * 1024

const sample: Attachment[] = [
  { id: 1, name: 'invoice-rounding-spec.pdf', size: 188416, time: '2 days ago' },
  { id: 2, name: 'totals-before-after.png', size: 93184, time: 'Yesterday' },
]

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function iconFor(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'bi-file-earmark-image'
  if (ext === 'pdf') return 'bi-file-earmark-pdf'
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'bi-file-earmark-spreadsheet'
  if (['doc', 'docx', 'txt'].includes(ext)) return 'bi-file-earmark-text'
  if (['zip', 'rar', '7z'].includes(ext)) return 'bi-file-earmark-zip'
  return 'bi-file-earmark'
}

// Files of a task: a drop area and the list. Design only: added files are listed (images with a
// small preview) but not uploaded. TODO (Step 4): POST flowtick/task/{id}/attachments and load the
// existing ones with the task.
export function Attachments({ disabled, onNotice }: { disabled: boolean; onNotice: (message: string) => void }) {
  const [files, setFiles] = useState<Attachment[]>(sample)
  const [over, setOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const nextId = useRef(100)
  const urls = useRef<string[]>([])
  const input = useRef<HTMLInputElement>(null)

  // Preview addresses are released when the page is left.
  useEffect(() => {
    const created = urls.current
    return () => created.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  function add(list: FileList | File[]) {
    const added: Attachment[] = []
    const rejected: string[] = []
    for (const file of Array.from(list)) {
      if (file.size > MAX_BYTES) {
        rejected.push(file.name)
        continue
      }
      nextId.current += 1
      let url: string | undefined
      if (file.type.startsWith('image/')) {
        url = URL.createObjectURL(file)
        urls.current.push(url)
      }
      added.push({ id: nextId.current, name: file.name, size: file.size, url, time: 'Just now' })
    }
    setError(rejected.length > 0 ? `${rejected.join(', ')} ${rejected.length === 1 ? 'is' : 'are'} larger than 10 MB and was not added.` : null)
    if (added.length > 0) {
      setFiles((prev) => [...prev, ...added])
      onNotice(added.length === 1 ? 'File added' : `${added.length} files added`)
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    if (!disabled) add(e.dataTransfer.files)
  }

  return (
    <section className="td-sec" aria-labelledby="td-att-title">
      <div className="td-sec__head">
        <h3 className="td-sec__title" id="td-att-title">
          Attachments {files.length > 0 && <span className="ui-count">{files.length}</span>}
        </h3>
      </div>

      {!disabled && (
        <div
          className={cx('td-drop', over && 'is-over')}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
          <span>
            Drop files here or{' '}
            <button type="button" className="td-link" onClick={() => input.current?.click()}>
              browse
            </button>
          </span>
          <input
            ref={input}
            type="file"
            multiple
            className="visually-hidden"
            aria-label="Choose files to attach"
            tabIndex={-1}
            onChange={(e) => {
              if (e.target.files) add(e.target.files)
              e.target.value = ''
            }}
          />
        </div>
      )}
      {error && (
        <p className="td-error" role="alert">
          <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> {error}
        </p>
      )}

      {files.length === 0 ? (
        <p className="td-empty">No attachments yet.</p>
      ) : (
        <ul className="td-files">
          {files.map((f) => (
            <li key={f.id}>
              <span className="td-files__thumb" aria-hidden="true">
                {f.url ? <img src={f.url} alt="" /> : <i className={cx('bi', iconFor(f.name))} />}
              </span>
              <span className="td-files__text">
                <span className="td-files__name">{f.name}</span>
                <span className="td-files__meta">
                  {formatSize(f.size)} · {f.time}
                </span>
              </span>
              {!disabled && (
                <button type="button" className="ft-iconbtn" aria-label={`Remove ${f.name}`} title="Remove" onClick={() => setFiles((prev) => prev.filter((x) => x.id !== f.id))}>
                  <i className="bi bi-x-lg" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
