import CloseIcon from '@mui/icons-material/Close'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import { HeaderPage, Modal } from '..'
import styles from './styles.module.scss'

interface ModalDeleteProps {
  showModal: boolean
  setShowModal: (value: boolean) => void
  message: string
  remove: () => void
}

export const ModalDelete = ({ showModal, setShowModal, message, remove }: ModalDeleteProps) => {
  if (!showModal) return null
  if (!message?.trim() || !remove) return null

  const handleClose = () => setShowModal(false)

  const handleRemove = () => {
    remove()
    handleClose()
  }

  return (
    <Modal isOpen={showModal} onClose={handleClose}>
      <HeaderPage eyebrow="Atenção" title="Confirmar exclusão" text={message} />

      <p className={styles.text}>Essa ação é permanente e não poderá ser desfeita depois da confirmação.</p>

      <div className={styles.modalActions}>
        <button className={`${styles.removeButtonModal} ${styles.buttonModal}`} onClick={handleRemove}>
          <DeleteForeverIcon /> Excluir
        </button>

        <button className={`${styles.cancelButtonModal} ${styles.buttonModal}`} onClick={handleClose}>
          <CloseIcon /> Cancelar
        </button>
      </div>
    </Modal>
  )
}
