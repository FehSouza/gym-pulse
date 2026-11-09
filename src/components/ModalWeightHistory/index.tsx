import { HeaderPage, Modal } from '..'
import styles from './styles.module.scss'

interface ModalWeightHistoryProps {
  history: { value?: number | string; date?: string }[]
  type: 'strength' | 'cardio'
  showModal: boolean
  setShowModal: (value: boolean) => void
}

interface ListItemProps {
  entry: { value?: number | string; date?: string }
  index: number
  isStrength: boolean
}

const ListItem = ({ entry, index, isStrength }: ListItemProps) => (
  <li className={`${styles.item} ${index === 0 ? styles.current : ''}`}>
    <span>{entry.date}</span>
    {index === 0 && <span className={styles.currentBadge}>Atual</span>}
    <span>
      {entry.value} {isStrength ? 'kg' : ''}
    </span>
  </li>
)

export const ModalWeightHistory = ({ history, type, showModal, setShowModal }: ModalWeightHistoryProps) => {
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

  const isStrength = type === 'strength'

  const handleClose = () => setShowModal(false)

  return (
    <Modal isOpen={showModal} onClose={handleClose}>
      <HeaderPage
        eyebrow="Progressão"
        title={`Histórico de ${isStrength ? 'cargas' : 'intensidades'}`}
        text={`Consulte as ${isStrength ? 'cargas' : 'intensidades'} já salvas para acompanhar a evolução do exercício.`}
      />

      <ul className={styles.list}>
        {formattedHistory.map((entry, index) => (
          <ListItem key={`${entry.date}-${entry.value}-${index}`} entry={entry} index={index} isStrength={isStrength} />
        ))}
      </ul>

      <button className={styles.buttonModal} onClick={handleClose}>
        Fechar
      </button>
    </Modal>
  )
}
