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

  const progress = exercises.reduce(
    (acc, exercise) => {
      const completedSets = item.session.completedSetsByExerciseId[exercise.id]?.filter(Boolean).length ?? 0
      const completedExercises = completedSets >= exercise.sets ? acc.completedExercises + 1 : acc.completedExercises

      return {
        totalSets: acc.totalSets + exercise.sets,
        completedSets: acc.completedSets + completedSets,
        completedExercises,
      }
    },
    { totalSets: 0, completedSets: 0, completedExercises: 0 }
  )

  const weeklyProgress = progress.totalSets ? Math.round((progress.completedSets / progress.totalSets) * 100) : 0

  return (
    <li className={styles.container}>
      <div className={styles.header}>
        <div className={styles.infos}>
          <h3 className={styles.name}>{name}</h3>

          {!hasExercises && <p className={styles.exercises}>Nenhum exercício cadastrado</p>}

          {hasExercises && (
            <p className={styles.exercises}>
              {quantityExercises === 1 && '1 exercício cadastrado'}
              {quantityExercises > 1 && `${quantityExercises} exercícios cadastrados`}
            </p>
          )}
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

      {hasExercises && (
        <div className={styles.progressSection}>
          <div
            className={styles.progressBar}
            aria-hidden="true"
            title={`${progress.completedSets}/${progress.totalSets} séries concluídas na semana`}
          >
            <div className={styles.progressFill} style={{ width: `${weeklyProgress}%` }} />
          </div>

          <div className={styles.progressStats}>
            <span className={styles.progressText}>
              {progress.completedSets}/{progress.totalSets} séries
            </span>
            <span className={styles.progressText}>
              {progress.completedExercises}/{quantityExercises} exercícios
            </span>
          </div>
        </div>
      )}
    </li>
  )
}
