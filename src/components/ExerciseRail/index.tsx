import type { Exercise } from '../../states'
import { getCompletedSetsCount, getExerciseSetTarget } from '../../utils'
import styles from './styles.module.scss'

interface ExerciseRailProps {
  exercise: Exercise
  index: number
  isActive: boolean
  completedSetsByExerciseId: Record<string, boolean[]>
  isExerciseCompleted: (exercise: Exercise) => boolean
  setCurrentExerciseIndex: (index: number) => void
}

export const ExerciseRail = ({
  exercise,
  index,
  isActive,
  completedSetsByExerciseId,
  isExerciseCompleted,
  setCurrentExerciseIndex,
}: ExerciseRailProps) => {
  const id = exercise.id
  const name = exercise.name
  const isCardio = exercise.type === 'cardio'

  const completedSets = getCompletedSetsCount(completedSetsByExerciseId[id])
  const targetSets = getExerciseSetTarget(exercise)
  const isCompleted = isExerciseCompleted(exercise)

  const textCardio = isCompleted ? 'Concluído' : 'Pendente'
  const textStrength = `${completedSets}/${targetSets} séries concluídas`

  return (
    <li>
      <button
        type="button"
        className={`${styles.container} ${isActive ? styles.active : ''}`.trim()}
        onClick={() => setCurrentExerciseIndex(index)}
        aria-current={isActive ? 'step' : undefined}
      >
        <span className={styles.index}>{index + 1}</span>

        <span className={styles.wrapper}>
          <strong className={styles.name}>{name}</strong>
          <span className={styles.text}>{isCardio ? textCardio : textStrength}</span>
        </span>
      </button>
    </li>
  )
}
