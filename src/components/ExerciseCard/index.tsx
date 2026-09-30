import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import EditDocumentIcon from '@mui/icons-material/EditDocument'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import { useState } from 'react'
import type { Exercise } from '../../states'
import { ModalWeightHistory } from '../ModalWeightHistory'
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
  const [showModal, setShowModal] = useState(false)

  const { id, type, name, sets, reps, duration, weight, notes } = exercise
  const currentWeight = weight?.[0]?.value
  const hasWeight = currentWeight !== undefined && currentWeight !== ''

  return (
    <li className={styles.exerciseCard}>
      <div className={styles.exerciseCardHeader}>
        <span className={styles.exerciseIndex}>{index + 1}</span>
        <div className={styles.exerciseMainInfo}>
          <h4 className={styles.exerciseName}>{name}</h4>
          {type === 'Força' && (
            <p className={styles.exerciseMeta}>
              {sets === 1 ? '1 série' : `${sets} séries`} x {reps === 1 ? '1 repetição' : `${reps} repetições`}
            </p>
          )}

          {type === 'Cardio' && <p className={styles.exerciseMeta}>{duration}</p>}
        </div>
      </div>

      <div className={styles.exerciseDetails}>
        {type === 'Força' && (
          <span className={styles.exerciseBadge}>
            {hasWeight ? `${currentWeight} kg` : 'Sem carga definida'}
          </span>
        )}

        {type === 'Cardio' && (
          <span className={styles.exerciseBadge}>
            {hasWeight ? `${currentWeight}` : 'Sem intensidade definida'}
          </span>
        )}

        {!!weight?.length && (
          <button className={styles.historyButton} onClick={() => setShowModal(true)}>
            {type === 'Força' ? 'Histórico de carga' : 'Histórico de intensidade'}
          </button>
        )}
      </div>

      {!!notes && <p className={styles.exerciseNotes}>{notes}</p>}

      <div className={styles.exerciseActions}>
        <div className={styles.reorderActions}>
          <button
            className={styles.iconButton}
            onClick={() => moveExercise(selectedTrainingId, id, 'up')}
            disabled={index === 0}
            aria-label={`Mover ${name} para cima`}
          >
            <KeyboardArrowUpIcon />
          </button>

          <button
            className={styles.iconButton}
            onClick={() => moveExercise(selectedTrainingId, id, 'down')}
            disabled={index === exercises.length - 1}
            aria-label={`Mover ${name} para baixo`}
          >
            <KeyboardArrowDownIcon />
          </button>
        </div>

        <div className={styles.manageActions}>
          <button
            className={styles.iconButton}
            onClick={() => openEditExerciseModal(exercise)}
            aria-label={`Editar ${name}`}
          >
            <EditDocumentIcon />
          </button>

          <button
            className={styles.iconButton}
            onClick={() => setExerciseToDelete(exercise)}
            aria-label={`Remover ${name}`}
          >
            <DeleteForeverIcon />
          </button>
        </div>
      </div>

      <ModalWeightHistory showModal={showModal} setShowModal={setShowModal} history={weight} type={type} />
    </li>
  )
}
