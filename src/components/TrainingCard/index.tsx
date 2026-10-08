import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { Link } from '@tanstack/react-router'
import { type Training } from '../../states'
import { getCompletedSetsCount, getExerciseSetTarget } from '../../utils'
import styles from './styles.module.scss'

interface TrainingCardProps {
  item: Training
}

export const TrainingCard = ({ item }: TrainingCardProps) => {
  const id = item.id
  const name = item.name
  const exercises = item.exercises
  const hasExercises = !!exercises?.length
  const quantityExercises = exercises?.length || 0

  const completedExercisesCount = exercises.filter((exercise) => {
    const completedSets = item.session.completedSetsByExerciseId[exercise.id]
    const completedSetsCount = getCompletedSetsCount(completedSets)
    const targetSetsCount = getExerciseSetTarget(exercise)

    return completedSetsCount >= targetSetsCount
  }).length
  const weeklyProgress = quantityExercises ? Math.round((completedExercisesCount / quantityExercises) * 100) : 0
  const progressText = `${completedExercisesCount}/${quantityExercises} ${quantityExercises === 1 ? 'exercício concluído' : 'exercícios concluídos'}`

  return (
    <li className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.name}>{name}</h3>

        <div className={styles.actions}>
          {hasExercises && (
            <Link
              to="/treino/$id/play"
              params={{ id }}
              search={{ openExercise: undefined }}
              className={styles.primaryAction}
            >
              <PlayArrowIcon />
            </Link>
          )}

          <Link
            to="/treino/$id"
            params={{ id }}
            search={{ openExercise: undefined }}
            className={styles.secondaryAction}
          >
            <ChevronRightIcon />
          </Link>
        </div>
      </div>

      {!hasExercises && <p className={styles.exercises}>Nenhum exercício cadastrado</p>}

      {hasExercises && (
        <div className={styles.progressSection}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${weeklyProgress}%` }} />
          </div>

          <span className={styles.exercises}>{progressText}</span>
        </div>
      )}
    </li>
  )
}
