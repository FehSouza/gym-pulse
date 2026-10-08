import type { Exercise } from '../../../states'
import styles from './styles.module.scss'

interface SetsProps {
  exercise: Exercise
  completedSets: boolean[]
  completedCount: number
  isCompleted: boolean
  onToggle: (exerciseId: string, setIndex: number) => void
}

export const Sets = ({ exercise, completedSets, completedCount, isCompleted, onToggle }: SetsProps) => (
  <div className={styles.setsSection}>
    {exercise.type === 'strength' && (
      <>
        <div className={styles.sectionHeading}>
          <h4>Séries</h4>
          <p className={styles.text}>
            {completedCount} de {exercise.sets} concluídas neste exercício.
          </p>
        </div>
        <div className={styles.setsGrid}>
          {completedSets.map((isDone, index) => (
            <button
              key={`${exercise.id}-${index}`}
              className={`${styles.setButton} ${isDone ? styles.done : ''}`.trim()}
              onClick={() => onToggle(exercise.id, index)}
              aria-pressed={isDone}
            >
              <span className={styles.text}>Série {index + 1}</span>
              <strong>{isDone ? 'Feita' : `${exercise.reps} reps`}</strong>
            </button>
          ))}
        </div>
      </>
    )}

    {exercise.type === 'cardio' && (
      <button
        className={`${styles.setButton} ${isCompleted ? styles.done : ''}`.trim()}
        onClick={() => onToggle(exercise.id, 0)}
        aria-pressed={isCompleted}
      >
        <span className={styles.text}>Cardio</span>
        <strong>{isCompleted ? 'Concluído' : 'Marcar como concluído'}</strong>
      </button>
    )}
  </div>
)
