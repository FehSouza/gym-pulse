import AddIcon from '@mui/icons-material/Add'
import { Link } from '@tanstack/react-router'
import { TextCtaCard, TrainingCard } from '../../components'
import { useTraining } from '../../states'
import styles from './styles.module.scss'

export const Home = () => {
  const training = useTraining((state) => state.training)

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Treinos</h1>

      {!training?.length && (
        <TextCtaCard
          title="Nenhum treino cadastrado"
          text="Crie o primeiro treino para começar a estruturar sua rotina."
          textLink={
            <>
              <AddIcon /> Cadastrar o primeiro treino
            </>
          }
          linkTo="/treino"
        />
      )}

      {!!training?.length && (
        <>
          <ul className={styles.trainingList}>
            {training.map((item) => (
              <TrainingCard key={item.id} item={item} />
            ))}
          </ul>

          <Link to="/treino" className={styles.link}>
            <AddIcon /> Cadastrar um novo treino
          </Link>
        </>
      )}
    </main>
  )
}
