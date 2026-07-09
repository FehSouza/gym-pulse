import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { ModalDelete, TrainingCard } from '../../components'
import { useTraining } from '../../states'
import styles from './index.module.scss'

export const Home = () => {
  const { training, removeAllTraining } = useTraining()
  const [showModal, setShowModal] = useState(false)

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

        <div className={styles.actions}>
          <Link to="/cadastrar-treino" className={styles.link}>
            Cadastrar um novo treino
          </Link>

          {training.length > 1 && (
            <>
              <button className={styles.removeButton} onClick={() => setShowModal(true)}>
                Deletar todos os treinos
              </button>

              <ModalDelete
                showModal={showModal}
                setShowModal={setShowModal}
                message="Tem certeza que deseja excluir todos os treinos?"
                remove={() => removeAllTraining()}
              />
            </>
          )}
        </div>
      </section>
    </main>
  )
}
