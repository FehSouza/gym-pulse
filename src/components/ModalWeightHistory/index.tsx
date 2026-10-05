import { HeaderPage, Modal } from '..'
import styles from './styles.module.scss'

interface ModalWeightHistoryProps {
  history: { value?: number | string; date?: string }[]
  type: 'Força' | 'Cardio'
  showModal: boolean
  setShowModal: (value: boolean) => void
}

interface ListItemProps {
  entry: { value?: number | string; date?: string }
  index: number
  isForce: boolean
}

const ListItem = ({ entry, index, isForce }: ListItemProps) => (
  <li className={styles.item}>
    <strong>{entry.date}</strong>
    {index === 0 && <span className={styles.currentBadge}>Atual</span>}
    <strong>
      {entry.value} {isForce ? 'kg' : ''}
    </strong>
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

  const isForce = type === 'Força'

  return (
    <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
      <HeaderPage
        eyebrow="Progressão"
        title={`Histórico de ${isForce ? 'cargas' : 'intensidades'}`}
        text={`Consulte as ${isForce ? 'cargas' : 'intensidades'} já salvas para acompanhar a evolução do exercício.`}
      />

      <ul className={styles.list}>
        {formattedHistory.map((entry, index) => (
          <ListItem key={`${entry.date}-${entry.value}-${index}`} entry={entry} index={index} isForce={isForce} />
        ))}
      </ul>

      <button className={styles.buttonModal} onClick={() => setShowModal(false)}>
        Fechar
      </button>
    </Modal>
  )
}
