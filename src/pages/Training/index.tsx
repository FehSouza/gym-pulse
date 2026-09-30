import AddIcon from '@mui/icons-material/Add'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { AddExercise, ExerciseCard, HeaderPage, ModalDelete, TextCtaCard } from '../../components'
import { useTraining, type Exercise } from '../../states'
import styles from './styles.module.scss'

interface TrainingProps {
  id?: string
  openExercise?: boolean
}

export const Training = ({ id, openExercise = false }: TrainingProps) => {
  const navigate = useNavigate()
  const { training, addTraining, editTraining, removeTraining, moveExercise, removeExercise } = useTraining()
  const [trainingName, setTrainingName] = useState(() => training.find((t) => t.id === id)?.name ?? '')
  const [warning, setWarning] = useState('')
  const [exerciseToEdit, setExerciseToEdit] = useState<Exercise | null>(null)
  const [exerciseToDelete, setExerciseToDelete] = useState<Exercise | null>(null)
  const [showModal, setShowModal] = useState(openExercise)
  const [showDeleteTrainingModal, setShowDeleteTrainingModal] = useState(false)

  const currentTraining = training.find((item) => item.id === id)
  const isMissingTraining = !!id && !currentTraining
  const currentExercises = currentTraining?.exercises ?? []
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
        ></TextCtaCard>
      </main>
    )
  }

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
          <TextCtaCard
            title="Salve o treino para começar a adicionar exercícios"
            text="Depois disso, a lista aparecerá aqui com a ordem e os detalhes principais de cada exercício."
          />
        )}

        {!!id && !currentExercises.length && (
          <TextCtaCard
            title="Nenhum exercício cadastrado ainda"
            text="Use o botão “Novo exercício” para adicionar o primeiro item deste treino."
          />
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
