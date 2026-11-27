import { useState, type DragEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { attachmentUrl, deleteAttachment, uploadAttachment, type Attachment } from '../../api/taskDetail'
import { queryKeys, useTaskAttachments } from '../../hooks/queries'
import { parseApiError } from '../../lib/apiError'
import { cx } from '../../lib/format'

const MAX_BYTES = 10 * 1024 * 1024
const IMAGE_EXT = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg']

const extOf = (name: string) => name.split('.').pop()?.toLowerCase() ?? ''

function iconFor(name: string): string {
  const ext = extOf(name)
  if (IMAGE_EXT.includes(ext)) return 'bi-file-earmark-image'
  if (ext === 'pdf') return 'bi-file-earmark-pdf'
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'bi-file-earmark-spreadsheet'
  if (['doc', 'docx', 'txt'].includes(ext)) return 'bi-file-earmark-text'
  if (['zip', 'rar', '7z'].includes(ext)) return 'bi-file-earmark-zip'
  return 'bi-file-earmark'
}

function formatWhen(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

// Files of a task: a drop area and the list. Uploads go one file at a time (POST flowtick/task/{id}/attachments,
// as legacy); files open from the gateway link; remove asks once inline. Upload and delete are not tested live.
export function Attachments({ taskId, disabled, onNotice }: { taskId: number; disabled: boolean; onNotice: (message: string) => void }) {
  const queryClient = useQueryClient()
  const list = useTaskAttachments(taskId)
  const files = list.data ?? []
  const [over, setOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.attachments(taskId) })

  async function add(picked: FileList | File[]) {
    if (uploading) return
    const all = Array.from(picked)
    const tooBig = all.filter((f) => f.size > MAX_BYTES).map((f) => f.name)
    const failed: string[] = []
    let added = 0
    for (const file of all.filter((f) => f.size <= MAX_BYTES)) {
      setUploading(file.name)
      try {
        await uploadAttachment(taskId, file)
        added += 1
      } catch (err) {
        failed.push(`${file.name} (${parseApiError(err).message})`)
      }
    }
    setUploading(null)
    const problems = [
      tooBig.length > 0 ? `${tooBig.join(', ')} ${tooBig.length === 1 ? 'is' : 'are'} larger than 10 MB.` : '',
      failed.length > 0 ? `Not uploaded: ${failed.join(', ')}.` : '',
    ].filter(Boolean)
    setError(problems.length > 0 ? problems.join(' ') : null)
    if (added > 0) {
      void refresh()
      onNotice(added === 1 ? 'File uploaded' : `${added} files uploaded`)
    }
  }

  async function remove(a: Attachment) {
    setDeletingId(a.id)
    try {
      await deleteAttachment(taskId, a.id)
      await refresh()
      onNotice('File removed')
      setConfirmId(null)
    } catch (err) {
      setError(`${a.fileName} was not removed: ${parseApiError(err).message}`)
    } finally {
      setDeletingId(null)
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    if (!disabled) void add(e.dataTransfer.files)
  }

  return (
    <section className="td-sec" aria-labelledby="td-att-title">
      <div className="td-sec__head">
        <h3 className="td-sec__title" id="td-att-title">
          Attachments {files.length > 0 && <span className="ui-count">{files.length}</span>}
        </h3>
      </div>

      {!disabled && (
        <label
          className={cx('td-drop', over && 'is-over')}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
          aria-busy={!!uploading}
        >
          <i className={uploading ? 'spinner-border spinner-border-sm' : 'bi bi-cloud-arrow-up'} aria-hidden="true" />
          <span role="status">
            {uploading ? (
              `Uploading ${uploading}…`
            ) : (
              <>
                Drop files here or <span className="td-link">browse</span>
              </>
            )}
          </span>
          <input
            type="file"
            multiple
            className="visually-hidden"
            aria-label="Choose files to attach"
            disabled={!!uploading}
            onChange={(e) => {
              if (e.target.files) void add(e.target.files)
              e.target.value = ''
            }}
          />
        </label>
      )}
      {error && (
        <p className="td-error" role="alert">
          <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> {error}
        </p>
      )}

      {list.isPending && list.fetchStatus !== 'idle' ? (
        <p className="td-empty">Loading attachments…</p>
      ) : list.isError ? (
        <p className="td-empty">
          Attachments could not be loaded.{' '}
          <button type="button" className="td-link" onClick={() => void list.refetch()}>
            Try again
          </button>
        </p>
      ) : files.length === 0 ? (
        <p className="td-empty">No attachments yet.</p>
      ) : (
        <ul className="td-files">
          {files.map((f) => {
            const url = attachmentUrl(taskId, f)
            const isImage = IMAGE_EXT.includes(extOf(f.fileName))
            return (
              <li key={f.id}>
                <span className="td-files__thumb" aria-hidden="true">
                  {isImage ? <img src={url} alt="" loading="lazy" /> : <i className={cx('bi', iconFor(f.fileName))} />}
                </span>
                <span className="td-files__text">
                  <a className="td-files__name" href={url} target="_blank" rel="noopener noreferrer">
                    {f.fileName}
                  </a>
                  <span className="td-files__meta">{formatWhen(f.at)}</span>
                </span>
                {!disabled &&
                  (confirmId === f.id ? (
                    <span className="d-inline-flex gap-1">
                      <button type="button" className="bd-quick__btn is-primary" disabled={deletingId === f.id} onClick={() => void remove(f)}>
                        {deletingId === f.id ? 'Removing…' : 'Remove'}
                      </button>
                      <button type="button" className="bd-quick__btn" disabled={deletingId === f.id} onClick={() => setConfirmId(null)}>
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button type="button" className="ft-iconbtn" aria-label={`Remove ${f.fileName}`} title="Remove" onClick={() => setConfirmId(f.id)}>
                      <i className="bi bi-trash3" aria-hidden="true" />
                    </button>
                  ))}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
