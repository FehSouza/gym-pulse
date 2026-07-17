import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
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
      <div className={styles.content}>
        <div className={styles.hero}>
          <span className={styles.eyebrow}>Atenção</span>
          <h2 className={styles.title}>Confirmar exclusão</h2>
          <p className={styles.modalText}>{message}</p>
        </div>

        <div className={styles.modalCard}>
          <p className={styles.helperText}>Essa ação é permanente e não poderá ser desfeita depois da confirmação.</p>

          <div className={styles.modalActions}>
            <button className={`${styles.removeButtonModal} ${styles.buttonModal}`} onClick={() => remove()}>
              <DeleteForeverIcon /> Excluir
            </button>

            <button className={`${styles.cancelButtonModal} ${styles.buttonModal}`} onClick={() => setShowModal(false)}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
