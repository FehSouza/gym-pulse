import type { Exercise } from '../../../states'
import styles from './styles.module.scss'

interface SetsProps {
  exercise: Exercise
  completedSets: boolean[]
  completedCount: number
  isCompleted: boolean
  onToggle: (exerciseId: string, setIndex: number) => void
}

interface ButtonSetProps {
  exercise: Exercise
  isDone: boolean
  index: number
  onToggle: (exerciseId: string, setIndex: number) => void
}

const ButtonSet = ({ exercise, isDone, index, onToggle }: ButtonSetProps) => {
  const handleClick = () => onToggle(exercise.id, index)

  return (
    <button
      className={`${styles.setButton} ${isDone ? styles.done : ''}`.trim()}
      onClick={handleClick}
      aria-pressed={isDone}
    >
      <span className={styles.text}>
        {index !== -1 && `Série ${index + 1} \n ${isDone ? 'Feita' : `${exercise.reps} reps`}`}
        {index === -1 && !isDone && 'Marcar todos como concluídos'}
        {index === -1 && isDone && 'Desmarcar todos'}
      </span>
    </button>
  )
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
            <ButtonSet
              key={`${exercise.id}-${index}`}
              exercise={exercise}
              isDone={isDone}
              index={index}
              onToggle={onToggle}
            />
          ))}
        </div>

        {completedSets.length > 1 && (
          <ButtonSet exercise={exercise} isDone={completedCount === exercise.sets} index={-1} onToggle={onToggle} />
        )}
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
