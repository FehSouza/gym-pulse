import AddIcon from '@mui/icons-material/Add'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { AddExercise, ExerciseCard, ModalDelete } from '../../components'
import { useTraining, type Exercise } from '../../states'
import styles from './styles.module.scss'

interface TrainingProps {
  id?: string
  openExercise?: boolean
}

export const Training = ({ id, openExercise = false }: TrainingProps) => {
  const navigate = useNavigate()
  const { training, addTraining, editTraining, moveExercise, removeExercise, removeTraining } = useTraining()

  const [trainingName, setTrainingName] = useState(() => training.find((t) => t.id === id)?.name ?? '')
  const [warning, setWarning] = useState('')
  const [showModal, setShowModal] = useState(openExercise)
  const [exerciseToEdit, setExerciseToEdit] = useState<Exercise | null>(null)
  const [exerciseToDelete, setExerciseToDelete] = useState<Exercise | null>(null)
  const [showDeleteTrainingModal, setShowDeleteTrainingModal] = useState(false)

  const currentTraining = training.find((item) => item.id === id)
  const currentExercises = currentTraining?.exercises ?? []
  const isMissingTraining = !!id && !currentTraining
  const normalizedTrainingName = trainingName.trim()
  const originalTrainingName = currentTraining?.name.trim() ?? ''
  const isSaveDisabled = !normalizedTrainingName || normalizedTrainingName === originalTrainingName

  const submitTraining = () => {
    const trainingIdToPersist = id

    if (isSaveDisabled) return

    if (!normalizedTrainingName) {
      setWarning('O nome do treino é obrigatório.')
      return setTimeout(() => setWarning(''), 4000)
    }

    const hasTraining = training.some((t) => {
      if (t.id === trainingIdToPersist) return false
      return t.name.trim().toLowerCase() === normalizedTrainingName.toLowerCase()
    })

    if (hasTraining) {
      setWarning('Já existe um treino com esse nome.')
      return setTimeout(() => setWarning(''), 4000)
    }

    if (!trainingIdToPersist) {
      const newTrainingId = crypto.randomUUID()

      addTraining({ name: normalizedTrainingName, id: newTrainingId, exercises: [] })

      setExerciseToEdit(null)
      setWarning('')
      return navigate({ to: '/treino/$id', params: { id: newTrainingId }, search: { openExercise: undefined } })
    }

    editTraining(trainingIdToPersist, { name: normalizedTrainingName })
    setWarning('')
  }

  const openEditExerciseModal = (exercise: Exercise) => {
    setExerciseToEdit(exercise)
    setShowModal(true)
  }

  const openCreateExerciseModal = () => {
    setExerciseToEdit(null)
    setShowModal(true)
  }

  const handleCloseExerciseModal = (value: boolean) => {
    setShowModal(value)

    if (!value && id) {
      navigate({
        to: '/treino/$id',
        params: { id },
        search: { openExercise: undefined },
        replace: true,
      })
    }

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

  if (isMissingTraining) {
    return (
      <main className={styles.container}>
        <section className={styles.pageHeader}>
          <span className={styles.eyebrow}>Treino indisponível</span>
          <h2 className={styles.title}>Edição de treino</h2>
          <p className={styles.supportingText}>Esse treino não está mais disponível para edição.</p>
        </section>

        <section className={styles.emptyState}>
          <div className={styles.emptyStateContent}>
            <p className={styles.emptyTitle}>Treino não encontrado</p>
            <p className={styles.supportingText}>Volte para a tela inicial e escolha um treino válido.</p>
            <Link to="/" className={styles.link}>
              Voltar para a tela inicial
            </Link>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className={styles.container}>
      <section className={styles.pageHeader}>
        <span className={styles.eyebrow}>{id ? 'Treino ativo' : 'Novo treino'}</span>
        <h2 className={styles.title}>{id ? 'Organize seu treino' : 'Cadastrar treino'}</h2>
        <p className={styles.supportingText}>
          {id
            ? 'Ajuste o nome, adicione exercícios e mantenha a ordem da sessão consistente.'
            : 'Defina o nome do treino para começar a cadastrar os exercícios.'}
        </p>
      </section>

      {!!id && (
        <section className={styles.actionsTraining}>
          <button className={styles.primaryButton} onClick={openCreateExerciseModal}>
            <AddIcon /> Novo exercício
          </button>

          {!!currentExercises?.length && (
            <Link
              to="/treino/$id/play"
              params={{ id }}
              search={{ openExercise: undefined }}
              className={styles.primaryButton}
            >
              <PlayArrowIcon />
              Iniciar treino
            </Link>
          )}

          <button
            className={` ${styles.dangerButton}`}
            onClick={() => setShowDeleteTrainingModal(true)}
            aria-label={`Excluir treino ${trainingName}`}
          >
            <DeleteForeverIcon /> Excluir treino
          </button>
        </section>
      )}

      <section className={styles.sectionCard}>
        <h3 className={styles.cardTitle}>Detalhes do treino</h3>

        <div className={styles.form}>
          <div className={styles.inputContainer}>
            <label className={styles.label} htmlFor="trainingName">
              Nome do treino
            </label>

            <input
              className={styles.input}
              type="text"
              name="trainingName"
              id="trainingName"
              value={trainingName}
              onChange={(e) => setTrainingName(e.target.value)}
              placeholder="Ex.: Segunda-feira, Upper A, Pernas"
            />

            {!!warning && <p className={styles.warning}>{warning}</p>}
          </div>

          <button className={styles.primaryButton} onClick={submitTraining} disabled={isSaveDisabled}>
            Salvar
          </button>

          <button className={styles.ghostButton} onClick={() => navigate({ to: '/' })}>
            Cancelar
          </button>
        </div>
      </section>

      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <div className={styles.exerciseHeading}>
            <h3 className={styles.exerciseTitle}>{trainingName || 'Exercícios do treino'}</h3>
            <p className={styles.supportingText}>Visualize, reordene e mantenha o treino pronto para executar.</p>
          </div>

          {currentExercises.length > 0 && (
            <span className={styles.exerciseCount}>
              {currentExercises.length === 1 ? '1 exercício' : `${currentExercises.length} exercícios`}
            </span>
          )}
        </div>

        {!id && (
          <div className={styles.emptyWrapper}>
            <p className={styles.emptyTitle}>Salve o treino para começar a adicionar exercícios</p>
            <p className={styles.supportingText}>
              Depois disso, a lista aparecerá aqui com a ordem e os detalhes principais de cada exercício.
            </p>
          </div>
        )}

        {!!id && !currentExercises.length && (
          <div className={styles.emptyWrapper}>
            <p className={styles.emptyTitle}>Nenhum exercício cadastrado ainda</p>
            <p className={styles.supportingText}>
              Use o botão “Novo exercício” para adicionar o primeiro item deste treino.
            </p>
          </div>
        )}

        {!!currentExercises.length && (
          <ul className={styles.exerciseList}>
            {currentExercises.map((exercise, index) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                index={index}
                exercises={currentExercises}
                selectedTrainingId={id ?? ''}
                moveExercise={moveExercise}
                openEditExerciseModal={openEditExerciseModal}
                setExerciseToDelete={setExerciseToDelete}
              />
            ))}
          </ul>
        )}

        {!!id && (
          <button className={styles.primaryButton} onClick={openCreateExerciseModal}>
            <AddIcon /> Novo exercício
          </button>
        )}
      </section>

      <AddExercise
        key={`${showModal}-${exerciseToEdit?.id ?? 'new'}`}
        showModal={showModal}
        setShowModal={handleCloseExerciseModal}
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
