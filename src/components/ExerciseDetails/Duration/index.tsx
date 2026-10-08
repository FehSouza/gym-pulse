import SaveIcon from '@mui/icons-material/Save'
import styles from './styles.module.scss'

interface DurationProps {
  exerciseId: string
  duration: string
  value: string
  feedback: string
  onChange: (value: string) => void
  onSave: () => void
}

export const Duration = ({ exerciseId, duration, value, feedback, onChange, onSave }: DurationProps) => (
  <div className={styles.container}>
    <label className={styles.label} htmlFor={`duration-${exerciseId}`}>
      Duração
    </label>

    <div className={styles.form}>
      <input
        id={`duration-${exerciseId}`}
        className={styles.input}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={duration || 'Ex.: 30 min'}
      />

      <button className={styles.primaryButton} onClick={onSave}>
        <SaveIcon /> Salvar
      </button>
    </div>

    {!!feedback && <p className={styles.feedback}>{feedback}</p>}
  </div>
)
