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
  openExerciseModal: (exercise: Exercise) => void
  setExerciseToDelete: (exercise: Exercise) => void
}

export const ExerciseCard = ({
  exercise,
  index,
  exercises,
  selectedTrainingId,
  moveExercise,
  openExerciseModal,
  setExerciseToDelete,
}: ExerciseCardProps) => {
  const [showModal, setShowModal] = useState(false)

  const { id, type, name, sets, reps, duration, weight, notes } = exercise
  const currentWeight = weight?.[0]?.value
  const isStrength = type === 'strength'

  return (
    <li className={styles.container}>
      <div className={styles.content}>
        <span className={styles.index}>{index + 1}</span>
        <div className={styles.mainInfo}>
          <h4 className={styles.name}>{name}</h4>
          <p className={styles.meta}>
            {isStrength
              ? `${sets === 1 ? '1 série' : `${sets} séries`} x ${reps === 1 ? '1 repetição' : `${reps} repetições`}`
              : duration}
          </p>
        </div>
      </div>

      <div className={styles.details}>
        {isStrength && <span className={styles.badge}>{currentWeight ? `${currentWeight} kg` : 'Sem carga'}</span>}
        {!isStrength && <span className={styles.badge}>{currentWeight ? `${currentWeight}` : 'Sem intensidade'}</span>}
        {!!weight?.length && (
          <button className={styles.historyButton} onClick={() => setShowModal(true)}>
            {`Histórico de ${isStrength ? 'carga' : 'intensidade'}`}
          </button>
        )}
      </div>

      {!!notes && <p className={styles.notes}>{notes}</p>}

      <div className={styles.actions}>
        <div className={styles.content}>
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

        <div className={styles.content}>
          <button
            className={styles.iconButton}
            onClick={() => openExerciseModal(exercise)}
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
