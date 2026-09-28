import EditDocumentIcon from '@mui/icons-material/EditDocument'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import SaveIcon from '@mui/icons-material/Save'
import SkipNextIcon from '@mui/icons-material/SkipNext'
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useTraining, type Exercise } from '../../states'
import styles from './styles.module.scss'

interface TrainingPlayProps {
  id: string
}

export const TrainingPlay = ({ id }: TrainingPlayProps) => {
  const navigate = useNavigate()

  const { editExercise, toggleExerciseSet, resetTrainingSession, syncTrainingSession } = useTraining()

  const currentTraining = useTraining((state) => state.training.find((item) => item.id === id))
  const currentExercises = currentTraining?.exercises ?? []
  const completedSetsByExerciseId = currentTraining?.session.completedSetsByExerciseId ?? {}

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
  const [weightInputByExerciseId, setWeightInputByExerciseId] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      currentExercises.map((exercise) => [
        exercise.id,
        exercise.weight?.[0]?.value !== undefined ? String(exercise.weight[0].value) : '',
      ])
    )
  )
  const [weightFeedback, setWeightFeedback] = useState('')
  const [isExerciseHeaderSticky, setIsExerciseHeaderSticky] = useState(false)
  const exerciseHeaderRef = useRef<HTMLDivElement>(null)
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

  const hasExercises = currentExercises.length > 0
  const resolvedExerciseIndex = hasExercises ? Math.min(currentExerciseIndex, currentExercises.length - 1) : 0

  const completedExercisesCount = currentExercises.filter((exercise) => {
    const completedSets = completedSetsByExerciseId[exercise.id]?.filter(Boolean).length ?? 0
    return completedSets >= (exercise.type === 'Cardio' ? 1 : exercise.sets)
  }).length
  const progress = currentExercises.length ? Math.round((completedExercisesCount / currentExercises.length) * 100) : 0

  useEffect(() => syncTrainingSession(id), [id, syncTrainingSession])

  useEffect(() => {
    const updateStickyState = () => {
      const headerTop = exerciseHeaderRef.current?.getBoundingClientRect().top

      if (headerTop === undefined) return

      setIsExerciseHeaderSticky(headerTop <= 64)
    }

    updateStickyState()
    window.addEventListener('scroll', updateStickyState, { passive: true })

    return () => window.removeEventListener('scroll', updateStickyState)
  }, [])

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
      ? exercise.type === 'Força'
        ? Number(nextWeightInput)
        : nextWeightInput
      : undefined

    if (exercise.type === 'Força' && nextWeightInput && Number.isNaN(nextWeightValue)) {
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
    setWeightFeedback(`${exercise.type === 'Força' ? 'Carga' : 'Intensidade'} salva no exercício.`)
  }

  const resetSession = () => {
    resetTrainingSession(id)
    setCurrentExerciseIndex(0)
  }

  if (!currentTraining) {
    return (
      <main className={styles.container}>
        <section className={styles.pageHeader}>
          <span className={styles.eyebrow}>Treino indisponível</span>
          <h2 className={styles.title}>Modo treino</h2>
          <p className={styles.supportingText}>Esse treino não está mais disponível para execução.</p>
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

  if (!hasExercises) {
    return (
      <main className={styles.container}>
        <section className={styles.pageHeader}>
          <span className={styles.eyebrow}>Modo treino</span>
          <h2 className={styles.title}>{currentTraining.name}</h2>
          <p className={styles.supportingText}>Cadastre pelo menos um exercício antes de iniciar a sessão.</p>
        </section>

        <section className={styles.emptyState}>
          <div className={styles.emptyStateContent}>
            <p className={styles.emptyTitle}>Sem exercícios para executar</p>

            <div className={styles.emptyActions}>
              <Link to="/treino/$id" params={{ id }} search={{ openExercise: true }} className={styles.primaryButton}>
                Adicionar exercício
              </Link>

              <Link
                to="/treino/$id"
                params={{ id }}
                search={{ openExercise: undefined }}
                className={styles.secondaryButton}
              >
                Voltar para edição
              </Link>
            </div>
          </div>
        </section>
      </main>
    )
  }

  const currentExercise = currentExercises[resolvedExerciseIndex]
  const currentExerciseCompletedSets = completedSetsByExerciseId[currentExercise.id] ?? []
  const completedSetsForCurrentExercise = currentExerciseCompletedSets.filter(Boolean).length
  const isCurrentExerciseDone =
    completedSetsForCurrentExercise >= (currentExercise.type === 'Cardio' ? 1 : currentExercise.sets)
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
      <section className={styles.pageHeader}>
        <span className={styles.eyebrow}>Modo treino</span>
        <h2 className={styles.title}>{currentTraining.name}</h2>
        <p className={styles.supportingText}>Passe pelos exercícios na ordem e marque as séries conforme concluir.</p>

        <div className={styles.heroActions}>
          <Link to="/treino/$id" params={{ id }} search={{ openExercise: undefined }} className={styles.primaryButton}>
            <EditDocumentIcon /> Editar treino
          </Link>

          <button className={styles.secondaryButton} onClick={resetSession}>
            <RestartAltIcon /> Reiniciar sessão
          </button>
        </div>
      </section>

      <section className={styles.summaryCard}>
        <div className={styles.progressMain}>
          <p className={styles.eyebrow}>Progresso geral</p>
          <h3 className={styles.supportingText}>{progress}% concluído</h3>
        </div>

        <div className={styles.progressSection}>
          <div className={styles.progressBar} aria-hidden="true">
            <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>

          <span className={styles.supportingText}>
            {completedExercisesCount}/{currentExercises.length} exercícios
          </span>
        </div>
      </section>

      <section className={styles.sessionLayout}>
        <aside className={styles.exerciseRail}>
          <div className={styles.progressMain}>
            <h3 className={styles.eyebrow}>Fila do treino</h3>
            <p className={styles.supportingText}>Toque para ir direto ao exercício desejado.</p>
          </div>

          <ul className={styles.exerciseRailList}>
            {currentExercises.map((exercise, index) => {
              const completedSets = completedSetsByExerciseId[exercise.id]?.filter(Boolean).length ?? 0
              const targetSets = exercise.type === 'Cardio' ? 1 : exercise.sets
              const isCompleted = completedSets >= targetSets
              const isActive = index === resolvedExerciseIndex
              const id = exercise.id
              const name = exercise.name
              const sets = targetSets

              return (
                <li key={id}>
                  <button
                    className={`${styles.exerciseRailButton} ${isActive ? styles.exerciseRailButtonActive : ''}`.trim()}
                    onClick={() => setCurrentExerciseIndex(index)}
                  >
                    <span className={styles.exerciseRailIndex}>{index + 1}</span>

                    <span className={styles.exerciseRailCopy}>
                      <strong className={styles.exerciseName}>{name}</strong>
                      <span className={styles.exerciseMeta}>
                        {exercise.type === 'Cardio'
                          ? isCompleted
                            ? 'Concluído'
                            : 'Pendente'
                          : `${completedSets}/${sets} séries ${isCompleted ? 'concluídas' : 'marcadas'}`}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </aside>

        <section className={styles.exerciseCard}>
          <div
            ref={exerciseHeaderRef}
            className={`${styles.exerciseHeader} ${isExerciseHeaderSticky ? styles.exerciseHeaderSticky : ''}`.trim()}
          >
            <div className={styles.exerciseHeading}>
              <p className={styles.summaryLabel}>Exercício {resolvedExerciseIndex + 1}</p>
              <h3 className={styles.exerciseName}>{currentExercise.name}</h3>
            </div>

            <span className={styles.exerciseStatus}>{isCurrentExerciseDone ? 'Concluído' : 'Em andamento'}</span>
          </div>

          {currentExercise.type === 'Força' && (
            <div className={styles.exerciseMetaCard}>
              <div className={styles.targetControl}>
                <span className={styles.targetLabel}>Séries</span>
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

          {currentExercise.type === 'Cardio' && (
            <div className={styles.setsSection}>
              <div className={styles.sectionHeading}>
                <h4>Duração</h4>
                <p className={styles.supportingText}>{currentExercise.duration}</p>
              </div>
            </div>
          )}

          <div className={styles.weightPanel}>
            <div className={styles.sectionHeading}>
              <h4>{currentExercise.type === 'Força' ? 'Carga - kg' : 'Intensidade'}</h4>
            </div>

            <div className={styles.weightForm}>
              <label className={styles.weightField} htmlFor={`weight-${currentExercise.id}`}>
                <input
                  id={`weight-${currentExercise.id}`}
                  className={styles.weightInput}
                  type={currentExercise.type === 'Força' ? 'number' : 'text'}
                  min={currentExercise.type === 'Força' ? '0' : undefined}
                  step={currentExercise.type === 'Força' ? '0.5' : undefined}
                  value={currentWeightInput}
                  onChange={(event) => {
                    const value = event.target.value

                    setWeightInputByExerciseId((currentState) => ({
                      ...currentState,
                      [currentExercise.id]: value,
                    }))

                    if (weightFeedback) setWeightFeedback('')
                  }}
                  placeholder={currentExercise.type === 'Força' ? 'Ex.: 40' : 'Ex.: alta, média, 7 km/h'}
                />
              </label>

              <button className={styles.primaryButton} onClick={() => saveWeight(currentExercise)}>
                <SaveIcon /> Salvar
              </button>
            </div>

            {currentExercise.type === 'Força' && (
              <div className={styles.weightPresets} aria-label="Adicionar carga">
                {[1, 2, 5, 10].map((amount) => (
                  <button key={amount} className={styles.ghostButton} onClick={() => addWeight(amount)}>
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

          {currentExercise.type === 'Força' && (
            <div className={styles.setsSection}>
              <div className={styles.sectionHeading}>
                <h4>Séries</h4>
                <p className={styles.supportingText}>
                  {completedSetsForCurrentExercise} de {currentExercise.sets} concluídas neste exercício.
                </p>
              </div>

              <div className={styles.setsGrid}>
                {currentExerciseCompletedSets.map((isDone, index) => (
                  <button
                    key={`${currentExercise.id}-${index}`}
                    className={`${styles.setButton} ${isDone ? styles.setButtonDone : ''}`.trim()}
                    onClick={() => toggleSet(currentExercise.id, index)}
                    aria-pressed={isDone}
                  >
                    <span className={styles.setLabel}>Série {index + 1}</span>
                    <strong>{isDone ? 'Feita' : `${currentExercise.reps} reps`}</strong>
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentExercise.type === 'Cardio' && (
            <div className={styles.setsSection}>
              <button
                className={`${styles.setButton} ${isCurrentExerciseDone ? styles.setButtonDone : ''}`.trim()}
                onClick={() => toggleSet(currentExercise.id, 0)}
                aria-pressed={isCurrentExerciseDone}
              >
                <span className={styles.setLabel}>Cardio</span>
                <strong>{isCurrentExerciseDone ? 'Concluído' : 'Marcar como concluído'}</strong>
              </button>
            </div>
          )}

          <div className={styles.exerciseFooter}>
            <button
              className={styles.secondaryButton}
              onClick={() => setCurrentExerciseIndex((index) => Math.max(index - 1, 0))}
              disabled={resolvedExerciseIndex === 0}
            >
              <SkipPreviousIcon /> Anterior
            </button>

            {resolvedExerciseIndex === currentExercises.length - 1 ? (
              <button className={styles.primaryButton} onClick={() => navigate({ to: '/' })}>
                {progress === 100 ? 'Encerrar sessão' : 'Voltar para o início'}
              </button>
            ) : (
              <button
                className={styles.primaryButton}
                onClick={() => setCurrentExerciseIndex((index) => Math.min(index + 1, currentExercises.length - 1))}
              >
                Próximo <SkipNextIcon />
              </button>
            )}
          </div>
        </section>
      </section>
    </main>
  )
}
