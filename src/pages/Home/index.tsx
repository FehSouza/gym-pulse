import { Link } from '@tanstack/react-router'
import { TrainingCard } from '../../components'
import { useTraining } from '../../states'
import styles from './index.module.scss'

export const Home = () => {
  const { training } = useTraining()

  return (
    <main className={styles.container}>
      <section className={styles.content}>
        <h2 className={styles.title}>Treinos</h2>

        {!training?.length && <p>Não há treinos cadastrados.</p>}

        {!!training?.length && (
          <ul className={styles.trainingList}>
            {training.map((item) => (
              <TrainingCard key={item.id} item={item} />
            ))}
          </ul>
        )}

        <Link to="/cadastrar-treino" className={styles.link}>
          Cadastrar um novo treino
        </Link>
      </section>
    </main>
  )
}
