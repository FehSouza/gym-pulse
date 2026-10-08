import type { Exercise } from '../states'

export const getCompletedSetsCount = (completedSets: boolean[] = []) =>
  completedSets.filter((isSetCompleted) => isSetCompleted).length

export const getExerciseSetTarget = (exercise: Exercise) => (exercise.type === 'cardio' ? 1 : exercise.sets)
