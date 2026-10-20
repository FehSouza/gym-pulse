import type { Exercise, Training } from '../states'

export interface ExerciseReference {
  trainingName: string
  exercise: Exercise
  date?: string
}

/** Finds the most recently updated occurrence of an exercise in another training. */
export const getExerciseReference = (
  exercise: Exercise,
  trainings: Training[],
  currentTrainingId: string
): ExerciseReference | undefined => {
  const normalizedName = exercise.name.trim().toLocaleLowerCase()

  return trainings
    .filter((training) => training.id !== currentTrainingId)
    .flatMap((training) =>
      training.exercises
        .filter(
          (candidate) =>
            candidate.type === exercise.type && candidate.name.trim().toLocaleLowerCase() === normalizedName
        )
        .map((candidate) => ({
          trainingName: training.name,
          exercise: candidate,
          date: candidate.updatedAt ?? candidate.weight?.[0]?.date,
        }))
    )
    .sort((first, second) => {
      const firstDate = first.date ? new Date(first.date).getTime() : 0
      const secondDate = second.date ? new Date(second.date).getTime() : 0

      return secondDate - firstDate
    })[0]
}
