import { HeaderPage } from '../HeaderPage'
import styles from './styles.module.scss'

interface ProgressCardProps {
  progress: number
  completedExercisesCount: number
  currentExercisesTotal: number
}

export const ProgressCard = ({ progress, completedExercisesCount, currentExercisesTotal }: ProgressCardProps) => (
  <section className={styles.contentCard}>
    <div className={styles.header}>
      <HeaderPage eyebrow="Progresso geral" text={`${progress}% concluído`} />

      <span className={styles.text}>
        {completedExercisesCount}/{currentExercisesTotal} exercícios
      </span>
    </div>

    <div className={styles.progressContent}>
      <div className={styles.progressBar} aria-hidden="true">
        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
      </div>
    </div>
  </section>
)
