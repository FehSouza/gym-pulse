import SaveIcon from '@mui/icons-material/Save'
import type { Exercise } from '../../../states'
import styles from './styles.module.scss'

interface WeightProps {
  exercise: Exercise
  value: string
  feedback: string
  onChange: (value: string) => void
  onSave: () => void
  onAddWeight: (amount: number) => void
}

export const Weight = ({ exercise, value, feedback, onChange, onSave, onAddWeight }: WeightProps) => (
  <div className={styles.container}>
    <label className={styles.label} htmlFor={`weight-${exercise.id}`}>
      {exercise.type === 'strength' ? 'Carga - kg' : 'Intensidade'}
    </label>

    <div className={styles.form}>
      <input
        id={`weight-${exercise.id}`}
        className={styles.input}
        type={exercise.type === 'strength' ? 'number' : 'text'}
        min={exercise.type === 'strength' ? '0' : undefined}
        step={exercise.type === 'strength' ? '0.5' : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={exercise.type === 'strength' ? 'Ex.: 40' : 'Ex.: alta, média, 7 km/h'}
      />

      <button className={styles.primaryButton} onClick={onSave}>
        <SaveIcon /> Salvar
      </button>
    </div>

    {exercise.type === 'strength' && (
      <div className={styles.presets} role="group" aria-label="Ajustar carga">
        {[1, 5, 10].map((amount) => (
          <div key={amount} className={styles.presetGroup}>
            <button
              className={`${styles.secondaryButton} ${styles.decreaseButton}`}
              type="button"
              aria-label={`Diminuir ${amount} kg`}
              onClick={() => onAddWeight(-amount)}
            >
              -{amount}
              <br /> kg
            </button>
            <button
              className={styles.secondaryButton}
              type="button"
              aria-label={`Aumentar ${amount} kg`}
              onClick={() => onAddWeight(amount)}
            >
              +{amount}
              <br /> kg
            </button>
          </div>
        ))}
      </div>
    )}

    {!!feedback && <p className={styles.feedback}>{feedback}</p>}
  </div>
)
