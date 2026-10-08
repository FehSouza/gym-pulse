import { useEffect, useState } from 'react'
import { useTraining, type Exercise } from '../../states'
import { getCompletedSetsCount } from '../../utils'
import { HeaderPage } from '../HeaderPage'
import { Duration } from './Duration'
import { Navigation } from './Navigation'
import { Notes } from './Notes'
import { Sets } from './Sets'
import styles from './styles.module.scss'
import { Targets } from './Targets'
import { Weight } from './Weight'

interface ExerciseDetailsProps {
  trainingId: string
  exercise: Exercise
  exerciseIndex: number
  completedSets: boolean[]
  isCompleted: boolean
  onToggleSet: (exerciseId: string, setIndex: number) => void
  onPrevious: () => void
  onNext: () => void
  onFinish: () => void
  isFirst: boolean
  isLast: boolean
  progress: number
}

export const ExerciseDetails = ({
  trainingId,
  exercise,
  exerciseIndex,
  completedSets,
  isCompleted,
  onToggleSet,
  onPrevious,
  onNext,
  onFinish,
  isFirst,
  isLast,
  progress,
}: ExerciseDetailsProps) => {
  const { editExercise } = useTraining()
  const [weightInputByExerciseId, setWeightInputByExerciseId] = useState<Record<string, string>>({})
  const [notesInputByExerciseId, setNotesInputByExerciseId] = useState<Record<string, string>>({})
  const [targetInputByExerciseId, setTargetInputByExerciseId] = useState<
    Record<string, { sets: string; reps: string }>
  >({})
  const [weightFeedback, setWeightFeedback] = useState('')
  const [durationInputByExerciseId, setDurationInputByExerciseId] = useState<Record<string, string>>({})
  const [durationFeedback, setDurationFeedback] = useState('')

  useEffect(() => {
    if (!weightFeedback) return

    const timeoutId = window.setTimeout(() => setWeightFeedback(''), 4000)
    return () => window.clearTimeout(timeoutId)
  }, [weightFeedback])

  useEffect(() => {
    if (!durationFeedback) return

    const timeoutId = window.setTimeout(() => setDurationFeedback(''), 4000)
    return () => window.clearTimeout(timeoutId)
  }, [durationFeedback])

  const currentWeightInput =
    weightInputByExerciseId[exercise.id] ??
    (exercise.weight?.[0]?.value === undefined ? '' : String(exercise.weight[0].value))
  const currentDurationInput = durationInputByExerciseId[exercise.id] ?? exercise.duration
  const currentNotesInput = notesInputByExerciseId[exercise.id] ?? exercise.notes ?? ''
  const isNotesSaveDisabled = currentNotesInput.trim() === (exercise.notes ?? '').trim()
  const currentTargetInput = targetInputByExerciseId[exercise.id] ?? {
    sets: String(exercise.sets),
    reps: String(exercise.reps),
  }

  const updateWeightInput = (value: string) => {
    setWeightInputByExerciseId((currentState) => ({ ...currentState, [exercise.id]: value }))
    if (weightFeedback) setWeightFeedback('')
  }

  const updateDurationInput = (value: string) => {
    setDurationInputByExerciseId((currentState) => ({ ...currentState, [exercise.id]: value }))
    if (durationFeedback) setDurationFeedback('')
  }

  const saveDuration = () => {
    const nextDuration = currentDurationInput.trim()

    if (!nextDuration) return setDurationFeedback('Informe uma duração válida para salvar.')
    if (nextDuration === exercise.duration) return setDurationFeedback('A duração já está atualizada.')

    editExercise(trainingId, exercise.id, { ...exercise, duration: nextDuration })
    setDurationInputByExerciseId((currentState) => ({ ...currentState, [exercise.id]: nextDuration }))
    setDurationFeedback('Duração salva no exercício.')
  }

  const saveTarget = (field: 'sets' | 'reps', value: string) => {
    const nextValue = Number(value)

    if (!Number.isInteger(nextValue) || nextValue < 1) {
      setTargetInputByExerciseId((currentState) => ({
        ...currentState,
        [exercise.id]: { ...currentState[exercise.id], [field]: String(exercise[field]) },
      }))
      return
    }

    editExercise(trainingId, exercise.id, { ...exercise, [field]: nextValue })
    setTargetInputByExerciseId((currentState) => ({
      ...currentState,
      [exercise.id]: { ...currentState[exercise.id], [field]: String(nextValue) },
    }))
  }

  const adjustTarget = (field: 'sets' | 'reps', amount: number) => {
    saveTarget(field, String(Math.max(1, exercise[field] + amount)))
  }

  const saveWeight = () => {
    const nextWeightInput = currentWeightInput.trim()
    const currentWeightHistory = exercise.weight ?? []
    const currentWeightValue = currentWeightHistory[0]?.value
    const nextWeightValue = nextWeightInput
      ? exercise.type === 'strength'
        ? Number(nextWeightInput)
        : nextWeightInput
      : undefined

    if (exercise.type === 'strength' && nextWeightInput && Number.isNaN(nextWeightValue))
      return setWeightFeedback('Informe uma carga válida para salvar.')

    if (nextWeightValue === currentWeightValue) return setWeightFeedback('A carga já está atualizada.')

    const weight =
      nextWeightValue === undefined
        ? currentWeightHistory
        : [{ value: nextWeightValue, date: new Date().toISOString() }, ...currentWeightHistory]

    editExercise(trainingId, exercise.id, { ...exercise, weight })
    setWeightInputByExerciseId((currentState) => ({
      ...currentState,
      [exercise.id]: nextWeightValue === undefined ? '' : String(nextWeightValue),
    }))
    setWeightFeedback(`${exercise.type === 'strength' ? 'Carga' : 'Intensidade'} salva no exercício.`)
  }

  const addWeight = (amount: number) => {
    const currentWeight = Number(exercise.weight?.[0]?.value) || 0
    const nextWeightValue = currentWeight + amount
    const weight = [{ value: nextWeightValue, date: new Date().toISOString() }, ...(exercise.weight ?? [])]

    editExercise(trainingId, exercise.id, { ...exercise, weight })
    setWeightInputByExerciseId((currentState) => ({ ...currentState, [exercise.id]: String(nextWeightValue) }))
    setWeightFeedback('Carga salva no exercício.')
  }

  const saveNotes = (isDisabled: boolean) => {
    const notes = currentNotesInput.trim()
    if (isDisabled) return
    editExercise(trainingId, exercise.id, { ...exercise, notes: notes || undefined })
  }

  return (
    <section className={styles.contentCard}>
      <div className={styles.exerciseHeader}>
        <HeaderPage eyebrow={exercise.name} text={`Exercício ${exerciseIndex + 1}`} />
        <span className={styles.exerciseStatus}>{isCompleted ? 'Concluído' : 'Em andamento'}</span>
      </div>

      <Targets
        exercise={exercise}
        value={currentTargetInput}
        onChange={(field, value) =>
          setTargetInputByExerciseId((currentState) => ({
            ...currentState,
            [exercise.id]: { ...(currentState[exercise.id] ?? currentTargetInput), [field]: value },
          }))
        }
        onSave={saveTarget}
        onAdjust={adjustTarget}
      />

      {exercise.type === 'cardio' && (
        <Duration
          exerciseId={exercise.id}
          duration={exercise.duration}
          value={currentDurationInput}
          feedback={durationFeedback}
          onChange={updateDurationInput}
          onSave={saveDuration}
        />
      )}

      <Weight
        exercise={exercise}
        value={currentWeightInput}
        feedback={weightFeedback}
        onChange={updateWeightInput}
        onSave={saveWeight}
        onAddWeight={addWeight}
      />

      <Notes
        exercise={exercise}
        value={currentNotesInput}
        onChange={(value) => setNotesInputByExerciseId((currentState) => ({ ...currentState, [exercise.id]: value }))}
        onSave={() => saveNotes(isNotesSaveDisabled)}
        isSaveDisabled={isNotesSaveDisabled}
      />

      <Sets
        exercise={exercise}
        completedSets={completedSets}
        completedCount={getCompletedSetsCount(completedSets)}
        isCompleted={isCompleted}
        onToggle={onToggleSet}
      />

      <Navigation
        isFirst={isFirst}
        isLast={isLast}
        progress={progress}
        onPrevious={onPrevious}
        onNext={onNext}
        onFinish={onFinish}
      />
    </section>
  )
}
