import { create } from 'zustand'

const TRAINING_STORAGE_KEY = 'training-list'

const formatDateKey = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const getCurrentWeekKey = (referenceDate = new Date()) => {
  const weekStart = new Date(referenceDate)

  weekStart.setHours(0, 0, 0, 0)
  weekStart.setDate(weekStart.getDate() - weekStart.getDay())

  return formatDateKey(weekStart)
}

export interface Exercise {
  id: string
  type: 'strength' | 'cardio'
  name: string
  sets: number
  reps: number
  duration: string
  weight: {
    value?: number | string
    date?: string
  }[]
  notes?: string
  updatedAt: string
}

export type ExerciseDraft = Omit<Exercise, 'updatedAt'>

export interface TrainingSession {
  completedSetsByExerciseId: Record<string, boolean[]>
  lastResetWeekKey: string
  startedAt?: string
  endedAt?: string
  elapsedSeconds?: number
}

export interface Training {
  id: string
  name: string
  exercises: Exercise[]
  session: TrainingSession
}

type TrainingDraft = Omit<Training, 'session'> & { session?: Partial<TrainingSession> }

interface TrainingState {
  training: Training[]
  addTraining: (newTraining: TrainingDraft) => void
  editTraining: (id: string, updatedTraining: Partial<Training>) => void
  removeTraining: (id: string) => void
  removeAllTraining: () => void
  moveTraining: (trainingId: string, direction: 'up' | 'down') => void
  addExercise: (trainingId: string, newExercise: ExerciseDraft) => void
  editExercise: (trainingId: string, exerciseId: string, updatedExercise: ExerciseDraft) => void
  removeExercise: (trainingId: string, exerciseId: string) => void
  moveExercise: (trainingId: string, exerciseId: string, direction: 'up' | 'down') => void
  toggleExerciseSet: (trainingId: string, exerciseId: string, setIndex: number) => void
  startTrainingSession: (trainingId: string) => void
  pauseTrainingSession: (trainingId: string) => void
  finishTrainingSession: (trainingId: string) => void
  resetTrainingSession: (trainingId: string) => void
  syncTrainingSession: (trainingId: string) => void
  importTraining: (importedTraining: Training[]) => void
}

const normalizeTrainingSession = (
  exercises: Exercise[],
  session?: Partial<TrainingSession>,
  options?: { resetCompletedSets?: boolean; weekKey?: string }
): TrainingSession => {
  const weekKey = options?.weekKey ?? session?.lastResetWeekKey ?? getCurrentWeekKey()

  return {
    completedSetsByExerciseId: Object.fromEntries(
      exercises.map((exercise) => [
        exercise.id,
        Array.from({ length: exercise.type === 'cardio' ? 1 : exercise.sets }, (_, index) => {
          if (options?.resetCompletedSets) return false
          return session?.completedSetsByExerciseId?.[exercise.id]?.[index] ?? false
        }),
      ])
    ),
    lastResetWeekKey: weekKey,
    startedAt: options?.resetCompletedSets ? undefined : session?.startedAt,
    endedAt: options?.resetCompletedSets ? undefined : session?.endedAt,
    elapsedSeconds: options?.resetCompletedSets ? undefined : session?.elapsedSeconds,
  }
}

const normalizeTraining = (training: TrainingDraft) => {
  const currentWeekKey = getCurrentWeekKey()
  const shouldResetForNewWeek = training.session?.lastResetWeekKey !== currentWeekKey
  const exercises: Exercise[] = training.exercises.map((exercise) => ({
    ...exercise,
    updatedAt: exercise.updatedAt || new Date().toISOString(),
    type: (exercise.type as string) === 'cardio' || (exercise.type as string) === 'Cardio' ? 'cardio' : 'strength',
    sets: Number.isInteger(exercise.sets) && exercise.sets > 0 ? exercise.sets : 1,
    reps: Number.isInteger(exercise.reps) && exercise.reps > 0 ? exercise.reps : 1,
    duration: typeof exercise.duration === 'string' ? exercise.duration : '',
  }))

  return {
    ...training,
    exercises,
    session: normalizeTrainingSession(exercises, training.session, {
      weekKey: currentWeekKey,
      resetCompletedSets: shouldResetForNewWeek,
    }),
  }
}

const readTrainingStorage = (): Training[] => {
  if (typeof window === 'undefined') return []

  try {
    const storedTraining = window.localStorage.getItem(TRAINING_STORAGE_KEY)
    if (!storedTraining) return []

    const parsedTraining = JSON.parse(storedTraining)

    if (!Array.isArray(parsedTraining)) return []

    const normalizedTraining = parsedTraining.map((training) => normalizeTraining(training))

    if (JSON.stringify(parsedTraining) !== JSON.stringify(normalizedTraining)) {
      window.localStorage.setItem(TRAINING_STORAGE_KEY, JSON.stringify(normalizedTraining))
    }

    return normalizedTraining
  } catch {
    return []
  }
}

export const useTraining = create<TrainingState>((set, get) => {
  const persistTraining = (training: Training[]) => {
    if (typeof window !== 'undefined') window.localStorage.setItem(TRAINING_STORAGE_KEY, JSON.stringify(training))
    set({ training })
  }

  return {
    training: readTrainingStorage(),

    addTraining: (newTraining) => {
      const updatedTraining = [...get().training, normalizeTraining(newTraining)]

      persistTraining(updatedTraining)
    },

    editTraining: (id, updatedTraining) => {
      const updatedTrainingList = get().training.map((training) =>
        training.id === id ? normalizeTraining({ ...training, ...updatedTraining }) : training
      )

      persistTraining(updatedTrainingList)
    },

    removeTraining: (id) => {
      const updatedTraining = get().training.filter((training) => training.id !== id)

      persistTraining(updatedTraining)
    },

    removeAllTraining: () => persistTraining([]),

    moveTraining: (trainingId, direction) => {
      const updatedTraining = get().training.slice()
      const trainingIndex = updatedTraining.findIndex((training) => training.id === trainingId)
      if (trainingIndex === -1) return

      const targetIndex = direction === 'up' ? trainingIndex - 1 : trainingIndex + 1
      if (targetIndex < 0 || targetIndex >= updatedTraining.length) return

      const [trainingToMove] = updatedTraining.splice(trainingIndex, 1)
      updatedTraining.splice(targetIndex, 0, trainingToMove)

      persistTraining(updatedTraining)
    },

    addExercise: (trainingId, newExercise) => {
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? normalizeTraining({
              ...training,
              exercises: [...training.exercises, { ...newExercise, updatedAt: new Date().toISOString() }],
            })
          : training
      )

      persistTraining(updatedTraining)
    },

    editExercise: (trainingId, exerciseId, updatedExercise) => {
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? normalizeTraining({
              ...training,
              exercises: training.exercises.map((exercise) =>
                exercise.id === exerciseId ? { ...updatedExercise, updatedAt: new Date().toISOString() } : exercise
              ),
            })
          : training
      )

      persistTraining(updatedTraining)
    },

    removeExercise: (trainingId, exerciseId) => {
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? normalizeTraining({
              ...training,
              exercises: training.exercises.filter((exercise) => exercise.id !== exerciseId),
            })
          : training
      )

      persistTraining(updatedTraining)
    },

    moveExercise: (trainingId, exerciseId, direction) => {
      const updatedTraining = get().training.map((training) => {
        if (training.id !== trainingId) return training

        const exerciseIndex = training.exercises.findIndex((exercise) => exercise.id === exerciseId)

        if (exerciseIndex === -1) return training

        const targetIndex = direction === 'up' ? exerciseIndex - 1 : exerciseIndex + 1

        if (targetIndex < 0 || targetIndex >= training.exercises.length) return training

        const reorderedExercises = [...training.exercises]
        const [exerciseToMove] = reorderedExercises.splice(exerciseIndex, 1)

        reorderedExercises.splice(targetIndex, 0, exerciseToMove)

        return normalizeTraining({
          ...training,
          exercises: reorderedExercises,
        })
      })

      persistTraining(updatedTraining)
    },

    toggleExerciseSet: (trainingId, exerciseId, setIndex) => {
      const updatedTraining = get().training.map((training) => {
        if (training.id !== trainingId) return training

        const exerciseSets = training.session.completedSetsByExerciseId[exerciseId]

        if (setIndex === -1) {
          const allDone = exerciseSets?.every((value) => value)
          return {
            ...training,
            session: {
              ...training.session,
              completedSetsByExerciseId: {
                ...training.session.completedSetsByExerciseId,
                [exerciseId]: exerciseSets.map(() => !allDone),
              },
            },
          }
        }

        if (!exerciseSets?.[setIndex] && exerciseSets?.[setIndex] !== false) return training

        return {
          ...training,
          session: {
            ...training.session,
            completedSetsByExerciseId: {
              ...training.session.completedSetsByExerciseId,
              [exerciseId]: exerciseSets.map((value, index) => (index === setIndex ? !value : value)),
            },
          },
        }
      })

      persistTraining(updatedTraining)
    },

    startTrainingSession: (trainingId) => {
      const currentTraining = get().training.find((training) => training.id === trainingId)
      if (!currentTraining || currentTraining.session.startedAt || currentTraining.session.endedAt) return

      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? { ...training, session: { ...training.session, startedAt: new Date().toISOString() } }
          : training
      )

      persistTraining(updatedTraining)
    },

    pauseTrainingSession: (trainingId) => {
      const currentTraining = get().training.find((training) => training.id === trainingId)
      const { startedAt, elapsedSeconds = 0, endedAt } = currentTraining?.session ?? {}
      if (!startedAt || endedAt) return

      const pausedAt = Date.now()
      const elapsedThisRun = Math.max(0, Math.floor((pausedAt - new Date(startedAt).getTime()) / 1000))
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? {
              ...training,
              session: {
                ...training.session,
                startedAt: undefined,
                elapsedSeconds: elapsedSeconds + elapsedThisRun,
              },
            }
          : training
      )

      persistTraining(updatedTraining)
    },

    finishTrainingSession: (trainingId) => {
      const currentTraining = get().training.find((training) => training.id === trainingId)
      if (!currentTraining?.session.startedAt || currentTraining.session.endedAt) return

      const finishedAt = new Date()
      const elapsedThisRun = Math.max(
        0,
        Math.floor((finishedAt.getTime() - new Date(currentTraining.session.startedAt).getTime()) / 1000)
      )
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? {
              ...training,
              session: {
                ...training.session,
                startedAt: undefined,
                endedAt: finishedAt.toISOString(),
                elapsedSeconds: (training.session.elapsedSeconds ?? 0) + elapsedThisRun,
              },
            }
          : training
      )

      persistTraining(updatedTraining)
    },

    resetTrainingSession: (trainingId) => {
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? {
              ...training,
              session: normalizeTrainingSession(training.exercises, training.session, {
                resetCompletedSets: true,
                weekKey: getCurrentWeekKey(),
              }),
            }
          : training
      )

      persistTraining(updatedTraining)
    },

    syncTrainingSession: (trainingId) => {
      const currentWeekKey = getCurrentWeekKey()
      const currentTraining = get().training.find((training) => training.id === trainingId)

      if (!currentTraining || currentTraining.session.lastResetWeekKey === currentWeekKey) return

      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? {
              ...training,
              session: normalizeTrainingSession(training.exercises, training.session, {
                resetCompletedSets: true,
                weekKey: currentWeekKey,
              }),
            }
          : training
      )

      persistTraining(updatedTraining)
    },

    importTraining: (importedTraining: Training[]) => {
      const updatedTraining = [...get().training, ...importedTraining.map((training) => normalizeTraining(training))]
      persistTraining(updatedTraining)
    },
  }
})
