import type { Exercise } from '../../../states'
import styles from './styles.module.scss'

interface TargetsProps {
  exercise: Exercise
  value: { sets: string; reps: string }
  onChange: (field: 'sets' | 'reps', value: string) => void
  onSave: (field: 'sets' | 'reps', value: string) => void
  onAdjust: (field: 'sets' | 'reps', amount: number) => void
}

export const Targets = ({ exercise, value, onChange, onSave, onAdjust }: TargetsProps) => {
  if (exercise.type !== 'strength') return null

  return (
    <div className={styles.exerciseMetaCard}>
      <TargetControl
        label="Séries"
        value={value.sets}
        ariaLabel="Quantidade de séries"
        onChange={(nextValue) => onChange('sets', nextValue)}
        onBlur={(nextValue) => onSave('sets', nextValue)}
        onAdjust={(amount) => onAdjust('sets', amount)}
      />
      <TargetControl
        label="Repetições"
        value={value.reps}
        ariaLabel="Quantidade de repetições"
        onChange={(nextValue) => onChange('reps', nextValue)}
        onBlur={(nextValue) => onSave('reps', nextValue)}
        onAdjust={(amount) => onAdjust('reps', amount)}
      />
    </div>
  )
}

interface TargetControlProps {
  label: string
  value: string
  ariaLabel: string
  onChange: (value: string) => void
  onBlur: (value: string) => void
  onAdjust: (amount: number) => void
}

const TargetControl = ({ label, value, ariaLabel, onChange, onBlur, onAdjust }: TargetControlProps) => (
  <div className={styles.targetControl}>
    <span className={styles.text}>{label}</span>
    <div className={styles.targetActions}>
      <button
        className={styles.targetButton}
        onClick={() => onAdjust(-1)}
        aria-label={`Diminuir ${label.toLowerCase()}`}
      >
        −
      </button>
      <input
        className={styles.targetInput}
        type="number"
        min="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={(event) => onBlur(event.target.value)}
        aria-label={ariaLabel}
      />
      <button
        className={styles.targetButton}
        onClick={() => onAdjust(1)}
        aria-label={`Aumentar ${label.toLowerCase()}`}
      >
        +
      </button>
    </div>
  </div>
)
