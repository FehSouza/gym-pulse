import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { Link } from '@tanstack/react-router'
import { type Training } from '../../states'
import styles from './styles.module.scss'

export const TrainingCard = ({ item }: { item: Training }) => {
  const id = item.id
  const name = item.name
  const exercises = item.exercises
  const hasExercises = !!exercises?.length
  const quantityExercises = exercises?.length || 0

  const completedExercises = exercises.filter((exercise) => {
    const completedSets = item.session.completedSetsByExerciseId[exercise.id]?.filter(Boolean).length ?? 0
    const targetSets = exercise.type === 'Cardio' ? 1 : exercise.sets

    return completedSets >= targetSets
  }).length
  const weeklyProgress = quantityExercises ? Math.round((completedExercises / quantityExercises) * 100) : 0

  return (
    <li className={styles.container}>
      <div className={styles.header}>
        <div className={styles.infos}>
          <h3 className={styles.name}>{name}</h3>
        </div>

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
          <div
            className={styles.progressBar}
            aria-hidden="true"
            title={`${completedExercises}/${quantityExercises} exercícios concluídos na semana`}
          >
            <div className={styles.progressFill} style={{ width: `${weeklyProgress}%` }} />
          </div>

          <div className={styles.progressStats}>
            <span className={styles.progressText}>
              {completedExercises}/{quantityExercises} exercícios concluídos
            </span>
          </div>
        </div>
      )}
    </li>
  )
}
