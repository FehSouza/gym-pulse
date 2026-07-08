import { create } from 'zustand'

interface Exercise {
  id: string
  name: string
  sets: number
  reps: number
  weight: number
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
  removeTraining: (id: string) => void
}

export const useTraining = create<TrainingState>((set) => ({
  training: JSON.parse(localStorage.getItem('training-list') || '[]'),

  addTraining: (newTraining) => {
    const updatedTraining = [...useTraining.getState().training, newTraining]

    localStorage.setItem('training-list', JSON.stringify(updatedTraining))
    set(() => ({ training: updatedTraining }))
  },

  removeTraining: (id) => {
    const currentTraining = useTraining.getState().training
    const updatedTraining = currentTraining.filter((training) => training.id !== id)

    localStorage.setItem('training-list', JSON.stringify(updatedTraining))
    set(() => ({ training: updatedTraining }))
  },
}))
