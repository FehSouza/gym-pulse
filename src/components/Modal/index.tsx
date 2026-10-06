import CloseIcon from '@mui/icons-material/Close'
import styles from './styles.module.scss'

interface ModalProps {
  children: React.ReactNode
  isOpen: boolean
  onClose: () => void
}

export const Modal = ({ children, isOpen, onClose }: ModalProps) => {
  if (!isOpen) return null

  return (
    <div className={styles.modal} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeButton} onClick={onClose} aria-label="Fechar modal">
          <CloseIcon />
        </button>

        {children}
      </div>
    </div>
  )
}
