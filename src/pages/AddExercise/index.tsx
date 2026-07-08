import { useNavigate } from '@tanstack/react-router'
import styles from './index.module.scss'

export const AddExercise = () => {
  const navigate = useNavigate()

  return (
    <main className={styles.container}>
      <section className={styles.content}>
        <button>Salvar exercício e cadastrar outro</button>
        <button onClick={() => navigate({ from: '/' })}>Salvar exercício e voltar para a tela inicial</button>
      </section>
    </main>
  )
}
