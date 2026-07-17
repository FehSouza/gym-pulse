import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { Link } from '@tanstack/react-router'
import { type Training } from '../../states'
import styles from './styles.module.scss'

export const TrainingCard = ({ item }: { item: Training }) => {
  const id = item.id
  const name = item.name
  const hasExercises = !!item.exercises?.length
  const quantityExercises = item.exercises?.length || 0

  return (
    <li className={styles.container}>
      <Link to="/treino/$id" params={{ id }} search={{ openExercise: undefined }} className={styles.link}>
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

        <div className={styles.button}>
          <ChevronRightIcon />
        </div>
      </Link>
    </li>
  )
}
