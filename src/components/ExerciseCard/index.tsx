import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import EditDocumentIcon from '@mui/icons-material/EditDocument'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import type { Exercise } from '../../states'
import styles from './styles.module.scss'

interface ExerciseCardProps {
  exercise: Exercise
  index: number
  exercises: Exercise[]
  selectedTrainingId: string
  moveExercise: (trainingId: string, exerciseId: string, direction: 'up' | 'down') => void
  openEditExerciseModal: (exercise: Exercise) => void
  setExerciseToDelete: (exercise: Exercise) => void
}

export const ExerciseCard = ({
  exercise,
  index,
  exercises,
  selectedTrainingId,
  moveExercise,
  openEditExerciseModal,
  setExerciseToDelete,
}: ExerciseCardProps) => {
  return (
    <li className={styles.exerciseCard}>
      <div className={styles.exerciseCardHeader}>
        <span className={styles.exerciseIndex}>{index + 1}</span>
        <div className={styles.exerciseMainInfo}>
          <h4 className={styles.exerciseName}>{exercise.name}</h4>
          <p className={styles.exerciseMeta}>
            {exercise.sets === 1 ? '1 série' : `${exercise.sets} séries`} x{' '}
            {exercise.reps === 1 ? '1 repetição' : `${exercise.reps} repetições`}
          </p>
        </div>
      </div>

      <div className={styles.exerciseDetails}>
        <span className={styles.exerciseBadge}>
          {exercise.weight?.[0]?.value ? `${exercise.weight[0].value} kg` : 'Sem carga definida'}
        </span>

        <button className={styles.historyButton}>Histórico de cargas</button>
      </div>

      {!!exercise.notes && <p className={styles.exerciseNotes}>{exercise.notes}</p>}

      <div className={styles.exerciseActions}>
        <div className={styles.reorderActions}>
          <button
            className={styles.iconButton}
            onClick={() => moveExercise(selectedTrainingId, exercise.id, 'up')}
            disabled={index === 0}
            aria-label={`Mover ${exercise.name} para cima`}
          >
            <KeyboardArrowUpIcon />
          </button>

          <button
            className={styles.iconButton}
            onClick={() => moveExercise(selectedTrainingId, exercise.id, 'down')}
            disabled={index === exercises.length - 1}
            aria-label={`Mover ${exercise.name} para baixo`}
          >
            <KeyboardArrowDownIcon />
          </button>
        </div>

        <div className={styles.manageActions}>
          <button
            className={styles.iconButton}
            onClick={() => openEditExerciseModal(exercise)}
            aria-label={`Editar ${exercise.name}`}
          >
            <EditDocumentIcon />
          </button>

          <button
            className={styles.iconButton}
            onClick={() => setExerciseToDelete(exercise)}
            aria-label={`Remover ${exercise.name}`}
          >
            <DeleteForeverIcon />
          </button>
        </div>
      </div>
    </li>
  )
}
