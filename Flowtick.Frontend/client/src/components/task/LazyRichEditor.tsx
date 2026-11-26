import { lazy, Suspense } from 'react'
import type { RichEditorProps } from './RichEditor'

// The editor (TipTap) is a separate chunk that loads the first time one is shown, so the rest of
// the app does not pay for it.
const RichEditor = lazy(() => import('./RichEditor'))

export function LazyRichEditor(props: RichEditorProps) {
  return (
    <Suspense
      fallback={
        // Inline styles: the editor's own stylesheet is part of the chunk that is still loading.
        <div
          role="status"
          aria-label="Loading editor"
          style={{ minHeight: props.compact ? 100 : 176, border: '1px solid var(--ft-line)', borderRadius: 3, background: 'var(--ft-bg-soft)' }}
        />
      }
    >
      <RichEditor {...props} />
    </Suspense>
  )
}
