import type { ExerciseReference as ExerciseReferenceData } from '../../../utils/exerciseReference'
import styles from './styles.module.scss'

interface ExerciseReferenceProps {
  reference: ExerciseReferenceData
}

export const ExerciseReference = ({ reference }: ExerciseReferenceProps) => {
  const { exercise, trainingName, date } = reference
  const isStrength = exercise.type === 'strength'
  const formattedDate = date
    ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(date))
    : 'Data não registrada'
  const weight = exercise.weight?.[0]?.value

  return (
    <div className={styles.reference}>
      <div className={styles.heading}>
        <h4>Registro em outro treino</h4>
        <span>{formattedDate}</span>
      </div>

      <p className={styles.details}>{trainingName}</p>

      <p className={styles.details}>
        {isStrength
          ? `${exercise.sets} séries de ${exercise.reps} repetições · ${weight !== undefined ? `${weight} kg` : 'Sem carga'}`
          : `${exercise.duration} · ${weight !== undefined ? `Intensidade: ${weight}` : 'Sem intensidade'}`}
      </p>

      {exercise.notes?.trim() && <p className={styles.details}>Observação: {exercise.notes}</p>}
    </div>
  )
}
