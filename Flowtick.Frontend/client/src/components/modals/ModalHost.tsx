import { useState } from 'react'
import { useShell } from '../shell/shellContext'
import { AppToast } from '../ui/AppToast'
import { AddBoardModal } from './AddBoardModal'
import { AddMemberModal } from './AddMemberModal'
import { CreateSprintModal } from './CreateSprintModal'
import { DeleteProjectModal } from './DeleteProjectModal'
import { ProjectModal } from './ProjectModal'
import './modals.css'

// Renders whichever global modal the shell has open. Each modal is mounted only while open,
// so its form state starts fresh every time. Also owns the confirmation toast for modals that
// finish with a message.
export function ModalHost() {
  const { modal, closeModal } = useShell()
  const [toast, setToast] = useState<string | null>(null)

  return (
    <>
      {modal?.type === 'member' && <AddMemberModal project={modal.project} onClose={closeModal} />}
      {modal?.type === 'board' && <AddBoardModal project={modal.project} onClose={closeModal} />}
      {modal?.type === 'project' && <ProjectModal project={modal.project} onClose={closeModal} />}
      {modal?.type === 'delete' && <DeleteProjectModal project={modal.project} onClose={closeModal} />}
      {modal?.type === 'sprint' && (
        <CreateSprintModal
          project={modal.project}
          onClose={closeModal}
          onCreated={(sprint) => {
            closeModal()
            setToast(`${sprint.name} created`)
          }}
        />
      )}
      <AppToast message={toast} onClose={() => setToast(null)} />
    </>
  )
}
