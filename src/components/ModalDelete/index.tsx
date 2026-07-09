import { Modal } from '../Modal'
import styles from './styles.module.scss'

interface ModalDeleteProps {
  showModal: boolean
  setShowModal: (value: boolean) => void
  message: string
  remove: () => void
}

export const ModalDelete = ({ showModal, setShowModal, message, remove }: ModalDeleteProps) => {
  return (
    <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
      <p className={styles.modalText}>{message}</p>
      <div className={styles.modalActions}>
        <button className={`${styles.removeButtonModal} ${styles.buttonModal}`} onClick={() => remove()}>
          Excluir
        </button>
        <button className={`${styles.cancelButtonModal} ${styles.buttonModal}`} onClick={() => setShowModal(false)}>
          Cancelar
        </button>
      </div>
    </Modal>
  )
}
