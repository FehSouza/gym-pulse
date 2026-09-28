import { Modal } from '..'
import styles from './styles.module.scss'

interface ModalWeightHistoryProps {
  showModal: boolean
  setShowModal: (value: boolean) => void
  history: { value?: number | string; date?: string }[]
  type: 'Força' | 'Cardio'
}

export const ModalWeightHistory = ({ showModal, setShowModal, history, type }: ModalWeightHistoryProps) => {
  const formattedHistory = history
    .filter((entry) => entry.value !== undefined)
    .map((entry) => ({
      value: entry.value,
      date: entry.date
        ? new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          }).format(new Date(entry.date))
        : 'Data não registrada',
    }))

  if (!formattedHistory?.length) return null

  return (
    <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
      <div className={styles.content}>
        <div className={styles.hero}>
          <span className={styles.eyebrow}>Progressão</span>
          <h2 className={styles.title}>{type === 'Força' ? 'Histórico de cargas' : 'Histórico de intensidade'}</h2>
          <p className={styles.modalText}>
            {type === 'Força'
              ? 'Consulte as cargas já salvas para acompanhar a evolução do exercício.'
              : 'Consulte as intensidades já salvas para acompanhar a evolução do exercício.'}
          </p>
        </div>

        <div className={styles.modalCard}>
          <ul className={styles.historyList}>
            {formattedHistory.map((entry, index) => (
              <li key={`${entry.date}-${entry.value}-${index}`} className={styles.historyItem}>
                <strong>{entry.date}</strong>
                {index === 0 && <span className={styles.currentBadge}>Atual</span>}
                <strong>
                  {entry.value} {type === 'Força' ? 'kg' : ''}
                </strong>
              </li>
            ))}
          </ul>

          <button className={styles.buttonModal} onClick={() => setShowModal(false)}>
            Fechar
          </button>
        </div>
      </div>
    </Modal>
  )
}
