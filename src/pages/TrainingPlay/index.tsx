import EditDocumentIcon from '@mui/icons-material/EditDocument'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import SaveIcon from '@mui/icons-material/Save'
import SkipNextIcon from '@mui/icons-material/SkipNext'
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ExerciseRail, HeaderPage, TextCtaCard } from '../../components'
import { useTraining, type Exercise } from '../../states'
import { getCompletedSetsCount, getExerciseSetTarget } from '../../utils'
import styles from './styles.module.scss'

interface TrainingPlayProps {
  id: string
}

export const TrainingPlay = ({ id }: TrainingPlayProps) => {
  const navigate = useNavigate()
  const { training, editExercise, toggleExerciseSet, resetTrainingSession, syncTrainingSession } = useTraining()
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)

  const currentTraining = training.find((item) => item.id === id)
  const currentExercises = currentTraining?.exercises ?? []
  const currentExercisesTotal = currentExercises.length
  const hasExercises = currentExercisesTotal > 0

  const resetSession = () => {
    resetTrainingSession(id)
    setCurrentExerciseIndex(0)
  }

  const completedSetsByExerciseId = currentTraining?.session.completedSetsByExerciseId ?? {}

  const isExerciseCompleted = (exercise: Exercise) => {
    const completedSets = completedSetsByExerciseId[exercise.id] ?? []
    const completedSetsCount = getCompletedSetsCount(completedSets)
    const targetSetsCount = getExerciseSetTarget(exercise)
    return completedSetsCount >= targetSetsCount
  }
  const completedExercisesCount = currentExercises.filter(isExerciseCompleted).length
  const progress = currentExercisesTotal === 0 ? 0 : Math.round((completedExercisesCount / currentExercisesTotal) * 100)

  const resolvedExerciseIndex = hasExercises ? Math.min(currentExerciseIndex, currentExercisesTotal - 1) : 0

  // Review

  const [weightInputByExerciseId, setWeightInputByExerciseId] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      currentExercises.map((exercise) => [
        exercise.id,
        exercise.weight?.[0]?.value ? String(exercise.weight[0].value ?? '') : '',
      ])
    )
  )
  const [weightFeedback, setWeightFeedback] = useState('')
  const [notesInputByExerciseId, setNotesInputByExerciseId] = useState<Record<string, string>>(() =>
    Object.fromEntries(currentExercises.map((exercise) => [exercise.id, exercise.notes ?? '']))
  )
  const [targetInputByExerciseId, setTargetInputByExerciseId] = useState<
    Record<string, { sets: string; reps: string }>
  >(() =>
    Object.fromEntries(
      currentExercises.map((exercise) => [exercise.id, { sets: String(exercise.sets), reps: String(exercise.reps) }])
    )
  )

  useEffect(() => syncTrainingSession(id), [id, syncTrainingSession])

  useEffect(() => {
    if (!weightFeedback) return

    const timeoutId = window.setTimeout(() => setWeightFeedback(''), 4000)

    return () => window.clearTimeout(timeoutId)
  }, [weightFeedback])

  const toggleSet = (exerciseId: string, setIndex: number) => toggleExerciseSet(id, exerciseId, setIndex)

  const saveExerciseTarget = (exercise: Exercise, field: 'sets' | 'reps', value: string) => {
    const nextValue = Number(value)

    if (!Number.isInteger(nextValue) || nextValue < 1) {
      setTargetInputByExerciseId((currentState) => ({
        ...currentState,
        [exercise.id]: { ...currentState[exercise.id], [field]: String(exercise[field]) },
      }))
      return
    }

    editExercise(id, exercise.id, { ...exercise, [field]: nextValue })
    setTargetInputByExerciseId((currentState) => ({
      ...currentState,
      [exercise.id]: { ...currentState[exercise.id], [field]: String(nextValue) },
    }))
  }

  const adjustExerciseTarget = (exercise: Exercise, field: 'sets' | 'reps', amount: number) => {
    saveExerciseTarget(exercise, field, String(Math.max(1, exercise[field] + amount)))
  }

  const saveWeight = (exercise: Exercise) => {
    const nextWeightInput = weightInputByExerciseId[exercise.id]?.trim() ?? ''
    const currentWeightHistory = exercise.weight ?? []
    const currentWeightValue = currentWeightHistory[0]?.value
    const nextWeightValue = nextWeightInput
      ? exercise.type === 'strength'
        ? Number(nextWeightInput)
        : nextWeightInput
      : undefined

    if (exercise.type === 'strength' && nextWeightInput && Number.isNaN(nextWeightValue)) {
      setWeightFeedback('Informe uma carga válida para salvar.')
      return
    }

    if (nextWeightValue === currentWeightValue) {
      setWeightFeedback('A carga já está atualizada.')
      return
    }

    const updatedWeightHistory = (() => {
      if (nextWeightValue === undefined) return currentWeightHistory

      return [{ value: nextWeightValue, date: new Date().toISOString() }, ...currentWeightHistory]
    })()

    editExercise(id, exercise.id, {
      ...exercise,
      weight: updatedWeightHistory,
    })

    setWeightInputByExerciseId((currentState) => ({
      ...currentState,
      [exercise.id]: nextWeightValue === undefined ? '' : String(nextWeightValue),
    }))
    setWeightFeedback(`${exercise.type === 'strength' ? 'Carga' : 'Intensidade'} salva no exercício.`)
  }

  if (!currentTraining)
    return (
      <main className={styles.container}>
        <HeaderPage
          eyebrow="Treino indisponível"
          title="Modo treino"
          text="Esse treino não está mais disponível para execução."
        />
        <TextCtaCard
          title="Treino não encontrado"
          text="Volte para a tela inicial e escolha um treino válido."
          textLink="Voltar para a tela inicial"
          linkTo="/"
        />
      </main>
    )

  if (!hasExercises)
    return (
      <main className={styles.container}>
        <HeaderPage
          eyebrow="Modo treino"
          title={currentTraining.name}
          text="Passe pelos exercícios na ordem e marque as séries conforme concluir."
        />
        <TextCtaCard
          title="Sem exercícios para executar"
          text="Cadastre pelo menos um exercício antes de iniciar a sessão."
          textLink="Adicionar exercício"
          linkTo={`/treino/${id}?openExercise=true`}
        />
      </main>
    )

  const currentExercise = currentExercises[resolvedExerciseIndex]
  const isCurrentExerciseDone = isExerciseCompleted(currentExercise)
  const currentExerciseCompletedSets = completedSetsByExerciseId[currentExercise.id] ?? []
  const completedSetsForCurrentExercise = getCompletedSetsCount(currentExerciseCompletedSets)

  const currentWeightInput = weightInputByExerciseId[currentExercise.id] ?? ''
  const currentNotesInput = notesInputByExerciseId[currentExercise.id] ?? ''
  const isNotesSaveDisabled = currentNotesInput.trim() === (currentExercise.notes ?? '').trim()
  const currentTargetInput = targetInputByExerciseId[currentExercise.id] ?? {
    sets: String(currentExercise.sets),
    reps: String(currentExercise.reps),
  }

  const addWeight = (amount: number) => {
    const currentWeight = Number(currentExercise.weight?.[0]?.value) || 0
    const nextWeightValue = currentWeight + amount
    const updatedWeightHistory = [
      { value: nextWeightValue, date: new Date().toISOString() },
      ...(currentExercise.weight ?? []),
    ]

    editExercise(id, currentExercise.id, {
      ...currentExercise,
      weight: updatedWeightHistory,
    })

    setWeightInputByExerciseId((currentState) => ({
      ...currentState,
      [currentExercise.id]: String(nextWeightValue),
    }))
    setWeightFeedback('Carga salva no exercício.')
  }

  const saveNotes = () => {
    const nextNotes = currentNotesInput.trim()

    if (isNotesSaveDisabled) return

    editExercise(id, currentExercise.id, {
      ...currentExercise,
      notes: nextNotes || undefined,
    })
  }

  return (
    <main className={styles.container}>
      <HeaderPage
        eyebrow="Modo treino"
        title={currentTraining.name}
        text="Passe pelos exercícios na ordem e marque as séries conforme concluir."
      />

      <div className={styles.buttonsContainer}>
        <Link to="/treino/$id" params={{ id }} search={{ openExercise: undefined }} className={styles.primaryButton}>
          <EditDocumentIcon /> Editar treino
        </Link>

        <button className={styles.secondaryButton} onClick={resetSession}>
          <RestartAltIcon /> Reiniciar sessão
        </button>
      </div>

      <section className={styles.contentCard}>
        <HeaderPage eyebrow="Progresso geral" text={`${progress}% concluído`} />

        <div className={styles.progressContent}>
          <div className={styles.progressBar} aria-hidden="true">
            <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>

          <span className={styles.text}>
            {completedExercisesCount}/{currentExercisesTotal} exercícios
          </span>
        </div>
      </section>

      <section className={styles.contentCard}>
        <HeaderPage eyebrow="Fila do treino" text="Toque para ir direto ao exercício desejado." />

        <ul className={styles.exerciseRailList}>
          {currentExercises.map((exercise, index) => (
            <ExerciseRail
              key={exercise.id}
              exercise={exercise}
              index={index}
              isActive={index === resolvedExerciseIndex}
              completedSetsByExerciseId={completedSetsByExerciseId}
              isExerciseCompleted={isExerciseCompleted}
              setCurrentExerciseIndex={setCurrentExerciseIndex}
            />
          ))}
        </ul>
      </section>

      <section className={styles.contentCard}>
        <div className={styles.exerciseHeader}>
          <HeaderPage eyebrow={`Exercício ${resolvedExerciseIndex + 1}`} text={currentExercise.name} />
          <span className={styles.exerciseStatus}>{isCurrentExerciseDone ? 'Concluído' : 'Em andamento'}</span>
        </div>

        {/* Review */}

        {currentExercise.type === 'strength' && (
          <div className={styles.exerciseMetaCard}>
            <div className={styles.targetControl}>
              <span className={styles.text}>Séries</span>
              <div className={styles.targetActions}>
                <button
                  className={styles.targetButton}
                  onClick={() => adjustExerciseTarget(currentExercise, 'sets', -1)}
                  aria-label="Diminuir séries"
                >
                  −
                </button>
                <input
                  className={styles.targetInput}
                  type="number"
                  min="1"
                  value={currentTargetInput.sets}
                  onChange={(event) =>
                    setTargetInputByExerciseId((currentState) => ({
                      ...currentState,
                      [currentExercise.id]: { ...currentTargetInput, sets: event.target.value },
                    }))
                  }
                  onBlur={(event) => saveExerciseTarget(currentExercise, 'sets', event.target.value)}
                  aria-label="Quantidade de séries"
                />
                <button
                  className={styles.targetButton}
                  onClick={() => adjustExerciseTarget(currentExercise, 'sets', 1)}
                  aria-label="Aumentar séries"
                >
                  +
                </button>
              </div>
            </div>

            <div className={styles.targetControl}>
              <span className={styles.targetLabel}>Repetições</span>
              <div className={styles.targetActions}>
                <button
                  className={styles.targetButton}
                  onClick={() => adjustExerciseTarget(currentExercise, 'reps', -1)}
                  aria-label="Diminuir repetições"
                >
                  −
                </button>
                <input
                  className={styles.targetInput}
                  type="number"
                  min="1"
                  value={currentTargetInput.reps}
                  onChange={(event) =>
                    setTargetInputByExerciseId((currentState) => ({
                      ...currentState,
                      [currentExercise.id]: { ...currentTargetInput, reps: event.target.value },
                    }))
                  }
                  onBlur={(event) => saveExerciseTarget(currentExercise, 'reps', event.target.value)}
                  aria-label="Quantidade de repetições"
                />
                <button
                  className={styles.targetButton}
                  onClick={() => adjustExerciseTarget(currentExercise, 'reps', 1)}
                  aria-label="Aumentar repetições"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}

        {currentExercise.type === 'cardio' && (
          <div className={styles.setsSection}>
            <div className={styles.sectionHeading}>
              <h4>Duração</h4>
              <p className={styles.text}>{currentExercise.duration}</p>
            </div>
          </div>
        )}

        <div className={styles.weightPanel}>
          <div className={styles.sectionHeading}>
            <h4>{currentExercise.type === 'strength' ? 'Carga - kg' : 'Intensidade'}</h4>
          </div>

          <div className={styles.weightForm}>
            <label className={styles.weightField} htmlFor={`weight-${currentExercise.id}`}>
              <input
                id={`weight-${currentExercise.id}`}
                className={styles.weightInput}
                type={currentExercise.type === 'strength' ? 'number' : 'text'}
                min={currentExercise.type === 'strength' ? '0' : undefined}
                step={currentExercise.type === 'strength' ? '0.5' : undefined}
                value={currentWeightInput}
                onChange={(event) => {
                  const value = event.target.value

                  setWeightInputByExerciseId((currentState) => ({
                    ...currentState,
                    [currentExercise.id]: value,
                  }))

                  if (weightFeedback) setWeightFeedback('')
                }}
                placeholder={currentExercise.type === 'strength' ? 'Ex.: 40' : 'Ex.: alta, média, 7 km/h'}
              />
            </label>

            <button className={styles.primaryButton} onClick={() => saveWeight(currentExercise)}>
              <SaveIcon /> Salvar
            </button>
          </div>

          {currentExercise.type === 'strength' && (
            <div className={styles.weightPresets} aria-label="Adicionar carga">
              {[1, 2, 5, 10].map((amount) => (
                <button key={amount} className={styles.secondaryButton} onClick={() => addWeight(amount)}>
                  +{amount} kg
                </button>
              ))}
            </div>
          )}

          {!!weightFeedback && <p className={styles.weightFeedback}>{weightFeedback}</p>}
        </div>

        <div className={styles.notesPanel}>
          <label className={styles.sectionHeading} htmlFor={`notes-${currentExercise.id}`}>
            <h4>Observações</h4>
          </label>
          <textarea
            id={`notes-${currentExercise.id}`}
            className={styles.notesInput}
            value={currentNotesInput}
            onChange={(event) =>
              setNotesInputByExerciseId((currentState) => ({
                ...currentState,
                [currentExercise.id]: event.target.value,
              }))
            }
            placeholder="Ex.: aumentar a carga na próxima sessão"
            rows={currentExercise.notes?.trim() ? 2 : 1}
          />
          <button className={styles.secondaryButton} onClick={saveNotes} disabled={isNotesSaveDisabled}>
            <SaveIcon /> Salvar observação
          </button>
        </div>

        {currentExercise.type === 'strength' && (
          <div className={styles.setsSection}>
            <div className={styles.sectionHeading}>
              <h4>Séries</h4>
              <p className={styles.text}>
                {completedSetsForCurrentExercise} de {currentExercise.sets} concluídas neste exercício.
              </p>
            </div>

            <div className={styles.setsGrid}>
              {currentExerciseCompletedSets.map((isDone, index) => (
                <button
                  key={`${currentExercise.id}-${index}`}
                  className={`${styles.setButton} ${isDone ? styles.done : ''}`.trim()}
                  onClick={() => toggleSet(currentExercise.id, index)}
                  aria-pressed={isDone}
                >
                  <span className={styles.text}>Série {index + 1}</span>
                  <strong>{isDone ? 'Feita' : `${currentExercise.reps} reps`}</strong>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentExercise.type === 'cardio' && (
          <div className={styles.setsSection}>
            <button
              className={`${styles.setButton} ${isCurrentExerciseDone ? styles.done : ''}`.trim()}
              onClick={() => toggleSet(currentExercise.id, 0)}
              aria-pressed={isCurrentExerciseDone}
            >
              <span className={styles.text}>Cardio</span>
              <strong>{isCurrentExerciseDone ? 'Concluído' : 'Marcar como concluído'}</strong>
            </button>
          </div>
        )}

        <div className={styles.buttonsContainer}>
          <button
            className={styles.secondaryButton}
            onClick={() => setCurrentExerciseIndex((index) => Math.max(index - 1, 0))}
            disabled={resolvedExerciseIndex === 0}
          >
            <SkipPreviousIcon /> Anterior
          </button>

          {resolvedExerciseIndex === currentExercisesTotal - 1 ? (
            <button className={styles.primaryButton} onClick={() => navigate({ to: '/' })}>
              {progress === 100 ? 'Encerrar sessão' : 'Voltar para o início'}
            </button>
          ) : (
            <button
              className={styles.primaryButton}
              onClick={() => setCurrentExerciseIndex((index) => Math.min(index + 1, currentExercisesTotal - 1))}
            >
              Próximo <SkipNextIcon />
            </button>
          )}
        </div>
      </section>
    </main>
  )
}
