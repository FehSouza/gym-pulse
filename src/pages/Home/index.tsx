import { Link } from '@tanstack/react-router'
import { TrainingCard } from '../../components'
import { useTraining } from '../../states'
import styles from './styles.module.scss'

export const Home = () => {
  const training = useTraining((state) => state.training)

  return (
    <main className={styles.container}>
      <section className={styles.content}>
        <h2 className={styles.title}>Treinos</h2>

        {!training?.length && (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Nenhum treino cadastrado ainda</p>
            <p className={styles.emptyDescription}>Crie o primeiro treino para começar a estruturar sua rotina.</p>
          </div>
        )}

        {!!training?.length && (
          <ul className={styles.trainingList}>
            {training.map((item) => (
              <TrainingCard key={item.id} item={item} />
            ))}
          </ul>
        )}

        <Link to="/treino" className={styles.link}>
          {training?.length ? 'Cadastrar um novo treino' : 'Cadastrar o primeiro treino'}
        </Link>
      </section>
    </main>
  )
}
