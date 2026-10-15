import AddIcon from '@mui/icons-material/Add'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { ImportExportTraining, ModalDelete, TextCtaCard, TrainingCard } from '../../components'
import { useTraining } from '../../states'
import styles from './styles.module.scss'

export const Home = () => {
  const { training, removeAllTraining } = useTraining()
  const [showModalDelete, setShowModalDelete] = useState(false)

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

          <button className={styles.secondaryButton} onClick={() => setShowModalDelete(true)}>
            <DeleteForeverIcon /> Excluir todos os treinos
          </button>

          <ModalDelete
            message="Tem certeza que deseja excluir todos os treinos?"
            remove={removeAllTraining}
            showModal={showModalDelete}
            setShowModal={setShowModalDelete}
          />
        </>
      )}

      <ImportExportTraining />
    </main>
  )
}
