import AddIcon from '@mui/icons-material/Add'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { ImportExportTraining, ModalDelete, TextCtaCard, TrainingCard } from '../../components'
import { useTraining } from '../../states'
import styles from './styles.module.scss'

export const Home = () => {
  const { training, removeAllTraining, moveTraining } = useTraining()
  const [showModalDelete, setShowModalDelete] = useState(false)
  const [showReorder, setShowReorder] = useState(false)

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
            {training.map((item, index) => (
              <TrainingCard
                key={item.id}
                item={item}
                index={index}
                trainingLength={training.length}
                showReorder={showReorder}
                moveTraining={moveTraining}
              />
            ))}
          </ul>

          <Link to="/treino" className={styles.link}>
            <AddIcon /> Cadastrar novo treino
          </Link>

          <div className={styles.utilityActions}>
            <div className={styles.wrapperButtons}>
              {training.length > 1 && (
                <button className={styles.secondaryButton} onClick={() => setShowReorder(!showReorder)}>
                  <RestartAltIcon /> {showReorder ? 'Concluir reordenação' : 'Reordenar treinos'}
                </button>
              )}

              <button
                className={`${styles.secondaryButton} ${styles.dangerButton}`}
                onClick={() => setShowModalDelete(true)}
              >
                <DeleteForeverIcon /> Excluir os treinos
              </button>
            </div>

            <ImportExportTraining />
          </div>

          <ModalDelete
            message="Tem certeza que deseja excluir todos os treinos?"
            remove={removeAllTraining}
            showModal={showModalDelete}
            setShowModal={setShowModalDelete}
          />
        </>
      )}

      {!training?.length && <ImportExportTraining />}
    </main>
  )
}
