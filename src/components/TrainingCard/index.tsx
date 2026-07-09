import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTraining, type Training } from '../../states'
import { ModalDelete } from '../ModalDelete'
import styles from './styles.module.scss'

export const TrainingCard = ({ item }: { item: Training }) => {
  const navigate = useNavigate()
  const { removeTraining } = useTraining()
  const [showModal, setShowModal] = useState(false)

  const id = item.id
  const name = item.name
  const hasExercises = !!item.exercises?.length
  const quantityExercises = item.exercises?.length || 0

  return (
    <li className={styles.container}>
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
          <button className={styles.button} onClick={() => {}}>
            <PlayArrowIcon fontSize="small" />
          </button>
        )}
        <button className={styles.button} onClick={() => navigate({ to: `/cadastrar-treino/${id}` })}>
          <EditIcon fontSize="small" />
        </button>
        <button className={styles.button} onClick={() => setShowModal(true)}>
          <DeleteIcon fontSize="small" />
        </button>
      </div>

      <ModalDelete
        showModal={showModal}
        setShowModal={setShowModal}
        message={`Tem certeza que deseja excluir o treino "${name}"?`}
        remove={() => removeTraining(id)}
      />
    </li>
  )
}
