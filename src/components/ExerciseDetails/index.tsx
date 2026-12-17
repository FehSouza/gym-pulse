import { useState } from 'react'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import { useTraining, type Exercise } from '../../states'
import { getCompletedSetsCount, temporaryMessage } from '../../utils'
import type { ExerciseReference as ExerciseReferenceData } from '../../utils/exerciseReference'
import { HeaderPage } from '../HeaderPage'
import { Duration } from './Duration'
import { ExerciseReference } from './ExerciseReference'
import { Navigation } from './Navigation'
import { Notes } from './Notes'
import { Sets } from './Sets'
import styles from './styles.module.scss'
import { Targets } from './Targets'
import { Weight } from './Weight'

interface ExerciseDetailsProps {
  trainingId: string
  exercise: Exercise
  reference?: ExerciseReferenceData
  exerciseIndex: number
  completedSets: boolean[]
  isCompleted: boolean
  sessionDuration: string
  onToggleSet: (exerciseId: string, setIndex: number) => void
  onPrevious: () => void
  onNext: () => void
  onFinish: () => void
  onGoHome: () => void
  isFirst: boolean
  isLast: boolean
  totalExercises: number
}

export const ExerciseDetails = ({
  trainingId,
  exercise,
  reference,
  exerciseIndex,
  completedSets,
  isCompleted,
  sessionDuration,
  onToggleSet,
  onPrevious,
  onNext,
  onFinish,
  onGoHome,
  isFirst,
  isLast,
  totalExercises,
}: ExerciseDetailsProps) => {
  const { editExercise } = useTraining()
  const [weightInputByExerciseId, setWeightInputByExerciseId] = useState<Record<string, string>>({})
  const [notesInputByExerciseId, setNotesInputByExerciseId] = useState<Record<string, string>>({})
  const [targetInputByExerciseId, setTargetInputByExerciseId] = useState<
    Record<string, { sets: string; reps: string }>
  >({})
  const [durationInputByExerciseId, setDurationInputByExerciseId] = useState<Record<string, string>>({})
  const [weightFeedback, setWeightFeedback] = useState('')
  const [durationFeedback, setDurationFeedback] = useState('')
  const [notesFeedback, setNotesFeedback] = useState('')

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
  }

  const updateDurationInput = (value: string) => {
    setDurationInputByExerciseId((currentState) => ({ ...currentState, [exercise.id]: value }))
  }

  const saveDuration = () => {
    const nextDuration = currentDurationInput.trim()

    if (!nextDuration)
      return temporaryMessage({ message: 'Informe uma duração válida para salvar.', setStatus: setDurationFeedback })

    if (nextDuration === exercise.duration)
      return temporaryMessage({ message: 'A duração já está atualizada.', setStatus: setDurationFeedback })

    editExercise(trainingId, exercise.id, { ...exercise, duration: nextDuration })
    setDurationInputByExerciseId((currentState) => ({ ...currentState, [exercise.id]: nextDuration }))
    temporaryMessage({ message: 'Duração salva no exercício.', setStatus: setDurationFeedback })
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
      return temporaryMessage({ message: 'Informe uma carga válida para salvar.', setStatus: setWeightFeedback })

    if (!nextWeightInput)
      return temporaryMessage({ message: 'Informe uma carga válida para salvar.', setStatus: setWeightFeedback })

    if (nextWeightValue === currentWeightValue)
      return temporaryMessage({ message: 'A carga já está atualizada.', setStatus: setWeightFeedback })

    const weight =
      nextWeightValue === undefined
        ? currentWeightHistory
        : [{ value: nextWeightValue, date: new Date().toISOString() }, ...currentWeightHistory]

    editExercise(trainingId, exercise.id, { ...exercise, weight })
    setWeightInputByExerciseId((currentState) => ({
      ...currentState,
      [exercise.id]: nextWeightValue === undefined ? '' : String(nextWeightValue),
    }))
    temporaryMessage({
      message: `${exercise.type === 'strength' ? 'Carga' : 'Intensidade'} salva no exercício.`,
      setStatus: setWeightFeedback,
    })
  }

  const addWeight = (amount: number) => {
    const currentWeight = Number(exercise.weight?.[0]?.value) || 0
    const nextWeightValue = Math.max(0, currentWeight + amount)
    if (nextWeightValue === currentWeight) return

    const weight = [{ value: nextWeightValue, date: new Date().toISOString() }, ...(exercise.weight ?? [])]

    editExercise(trainingId, exercise.id, { ...exercise, weight })
    setWeightInputByExerciseId((currentState) => ({ ...currentState, [exercise.id]: String(nextWeightValue) }))
    temporaryMessage({ message: 'Carga salva no exercício.', setStatus: setWeightFeedback })
  }

  const saveNotes = (isDisabled: boolean) => {
    const notes = currentNotesInput.trim()
    if (isDisabled) return
    editExercise(trainingId, exercise.id, { ...exercise, notes: notes || undefined })
    temporaryMessage({ message: 'Observação salva no exercício.', setStatus: setNotesFeedback })
  }

  return (
    <section className={styles.contentCard}>
      <div className={styles.exerciseHeader}>
        <HeaderPage eyebrow={exercise.name} text={`Exercício ${exerciseIndex + 1} de ${totalExercises}`} />
        <div className={styles.sessionInfo}>
          <span className={styles.sessionDuration}>
            <AccessTimeIcon fontSize="small" />
            <time>{sessionDuration}</time>
          </span>
          <span className={styles.exerciseStatus}>{isCompleted ? 'Concluído' : 'Em andamento'}</span>
        </div>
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
        feedback={notesFeedback}
      />

      {reference && <ExerciseReference reference={reference} />}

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
        onPrevious={onPrevious}
        onNext={onNext}
        onFinish={onFinish}
        onGoHome={onGoHome}
      />
    </section>
  )
}
