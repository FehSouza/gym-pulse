import AddIcon from '@mui/icons-material/Add'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { AddExercise, AddTraining, ExerciseCard, HeaderPage, ModalDelete, TextCtaCard } from '../../components'
import { useTraining, type Exercise } from '../../states'
import styles from './styles.module.scss'

interface TrainingProps {
  id?: string
  openExercise?: boolean
}

export const Training = ({ id, openExercise = false }: TrainingProps) => {
  const navigate = useNavigate()
  const { training, removeTraining, moveExercise, removeExercise } = useTraining()
  const [trainingName, setTrainingName] = useState(() => training.find((t) => t.id === id)?.name ?? '')
  const [exerciseToEdit, setExerciseToEdit] = useState<Exercise | null>(null)
  const [exerciseToDelete, setExerciseToDelete] = useState<Exercise | null>(null)
  const [showModal, setShowModal] = useState(openExercise)
  const [showDeleteTrainingModal, setShowDeleteTrainingModal] = useState(false)

  const currentTraining = training.find((item) => item.id === id)
  const isMissingTraining = !!id && !currentTraining
  const currentExercises = currentTraining?.exercises ?? []

  const openExerciseModal = (exercise: Exercise | null) => {
    setExerciseToEdit(exercise)
    setShowModal(true)
  }

  const closeExerciseModal = (value: boolean) => {
    setShowModal(value)

    if (!value && id)
      navigate({ to: '/treino/$id', params: { id }, search: { openExercise: undefined }, replace: true })

    if (!value) setExerciseToEdit(null)
  }

  const handleRemoveExercise = () => {
    if (!id || !exerciseToDelete) return
    removeExercise(id, exerciseToDelete.id)
    setExerciseToDelete(null)
  }

  const handleRemoveTraining = () => {
    if (!id) return
    removeTraining(id)
    setShowDeleteTrainingModal(false)
    navigate({ to: '/' })
  }

  if (isMissingTraining)
    return (
      <main className={styles.container}>
        <HeaderPage
          eyebrow="Treino indisponível"
          title="Edição de treino"
          text="Esse treino não está mais disponível para edição."
        />

        <TextCtaCard
          title="Treino não encontrado"
          text="Volte para a tela inicial e escolha um treino válido."
          textLink="Voltar para a tela inicial"
          linkTo="/"
        />
      </main>
    )

  return (
    <main className={styles.container}>
      <HeaderPage
        eyebrow={id ? 'Treino ativo' : 'Novo treino'}
        title={id ? 'Organize seu treino' : 'Cadastre seu treino'}
        text={
          id
            ? 'Ajuste o nome, adicione exercícios e mantenha a ordem da sessão consistente.'
            : 'Defina o nome do treino para começar a cadastrar os exercícios.'
        }
      />

      {!!id && (
        <div className={styles.actionsTraining}>
          <button className={styles.primaryButton} onClick={() => openExerciseModal(null)}>
            <AddIcon /> Novo exercício
          </button>

          {!!currentExercises?.length && (
            <Link
              to="/treino/$id/play"
              params={{ id }}
              search={{ openExercise: undefined }}
              className={styles.primaryButton}
            >
              <PlayArrowIcon /> Iniciar treino
            </Link>
          )}

          <button className={styles.dangerButton} onClick={() => setShowDeleteTrainingModal(true)}>
            <DeleteForeverIcon /> Excluir treino
          </button>
        </div>
      )}

      <AddTraining id={id} trainingName={trainingName} setTrainingName={setTrainingName} />

      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <div className={styles.exerciseHeading}>
            <h2 className={styles.title}>{trainingName || 'Exercícios do treino'}</h2>
            <p className={styles.text}>Visualize, reordene e mantenha o treino pronto para executar.</p>
          </div>

          {!!currentExercises?.length && (
            <span className={styles.exerciseCount}>
              {currentExercises.length === 1 ? '1 exercício' : `${currentExercises.length} exercícios`}
            </span>
          )}
        </div>

        {!id && (
          <TextCtaCard
            title="Salve o treino para começar a adicionar exercícios"
            text="Depois disso, a lista aparecerá aqui com a ordem e os detalhes principais de cada exercício."
          />
        )}

        {!!id && !currentExercises?.length && (
          <TextCtaCard
            title="Nenhum exercício cadastrado ainda"
            text="Use o botão “Novo exercício” para adicionar o primeiro item deste treino."
          />
        )}

        {!!currentExercises?.length && (
          <ul className={styles.exerciseList}>
            {currentExercises.map((exercise, index) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                index={index}
                exercises={currentExercises}
                selectedTrainingId={id ?? ''}
                moveExercise={moveExercise}
                openExerciseModal={openExerciseModal}
                setExerciseToDelete={setExerciseToDelete}
              />
            ))}
          </ul>
        )}

        {!!id && (
          <button className={styles.primaryButton} onClick={() => openExerciseModal(null)}>
            <AddIcon /> Novo exercício
          </button>
        )}
      </div>

      <AddExercise
        key={`${showModal}-${exerciseToEdit?.id ?? 'new'}`}
        showModal={showModal}
        setShowModal={closeExerciseModal}
        idTraining={id ?? ''}
        exerciseToEdit={exerciseToEdit}
      />

      <ModalDelete
        showModal={showDeleteTrainingModal}
        setShowModal={setShowDeleteTrainingModal}
        message={`Tem certeza que deseja excluir o treino "${trainingName}"?`}
        remove={handleRemoveTraining}
      />

      <ModalDelete
        showModal={!!exerciseToDelete}
        setShowModal={() => setExerciseToDelete(null)}
        message={`Tem certeza que deseja excluir o exercício "${exerciseToDelete?.name ?? ''}"?`}
        remove={handleRemoveExercise}
      />
    </main>
  )
}
