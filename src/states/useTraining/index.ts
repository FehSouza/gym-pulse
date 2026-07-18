import { create } from 'zustand'

const TRAINING_STORAGE_KEY = 'training-list'

export interface Exercise {
  id: string
  name: string
  sets: number
  reps: number
  weight: {
    value?: number
    date?: string
  }[]
  notes?: string
}

export interface Training {
  id: string
  name: string
  exercises: Exercise[]
}

interface TrainingState {
  training: Training[]
  addTraining: (newTraining: Training) => void
  editTraining: (id: string, updatedTraining: Partial<Training>) => void
  removeTraining: (id: string) => void
  addExercise: (trainingId: string, newExercise: Exercise) => void
  editExercise: (trainingId: string, exerciseId: string, updatedExercise: Exercise) => void
  removeExercise: (trainingId: string, exerciseId: string) => void
  moveExercise: (trainingId: string, exerciseId: string, direction: 'up' | 'down') => void
}

const readTrainingStorage = (): Training[] => {
  if (typeof window === 'undefined') return []

  try {
    const storedTraining = window.localStorage.getItem(TRAINING_STORAGE_KEY)
    if (!storedTraining) return []

    const parsedTraining = JSON.parse(storedTraining)
    return Array.isArray(parsedTraining) ? parsedTraining : []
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
      const updatedTraining = [...get().training, newTraining]

      persistTraining(updatedTraining)
    },

    editTraining: (id, updatedTraining) => {
      const updatedTrainingList = get().training.map((training) =>
        training.id === id ? { ...training, ...updatedTraining } : training
      )

      persistTraining(updatedTrainingList)
    },

    removeTraining: (id) => {
      const updatedTraining = get().training.filter((training) => training.id !== id)

      persistTraining(updatedTraining)
    },

    addExercise: (trainingId, newExercise) => {
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId ? { ...training, exercises: [...training.exercises, newExercise] } : training
      )

      persistTraining(updatedTraining)
    },

    editExercise: (trainingId, exerciseId, updatedExercise) => {
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? {
              ...training,
              exercises: training.exercises.map((exercise) =>
                exercise.id === exerciseId ? updatedExercise : exercise
              ),
            }
          : training
      )

      persistTraining(updatedTraining)
    },

    removeExercise: (trainingId, exerciseId) => {
      const updatedTraining = get().training.map((training) =>
        training.id === trainingId
          ? {
              ...training,
              exercises: training.exercises.filter((exercise) => exercise.id !== exerciseId),
            }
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

        return {
          ...training,
          exercises: reorderedExercises,
        }
      })

      persistTraining(updatedTraining)
    },
  }
})
