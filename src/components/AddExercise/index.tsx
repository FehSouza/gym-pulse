import { useState } from 'react'
import { HeaderPage, Modal } from '..'
import { useTraining, type Exercise } from '../../states'
import { Input, Textarea } from '../../ui'
import styles from './styles.module.scss'

interface AddExerciseProps {
  showModal: boolean
  setShowModal: (value: boolean) => void
  idTraining: string
  exerciseToEdit?: Exercise | null
}

export const AddExercise = ({ showModal, setShowModal, idTraining, exerciseToEdit = null }: AddExerciseProps) => {
  const { training, addExercise, editExercise } = useTraining()

  const [exerciseType, setExerciseType] = useState(exerciseToEdit?.type ?? 'Força')
  const [name, setName] = useState(exerciseToEdit?.name ?? '')
  const [sets, setSets] = useState(exerciseToEdit ? String(exerciseToEdit.sets) : '')
  const [reps, setReps] = useState(exerciseToEdit ? String(exerciseToEdit.reps) : '')
  const [duration, setDuration] = useState(exerciseToEdit?.duration ?? '')
  const [weight, setWeight] = useState(
    exerciseToEdit?.weight?.[0]?.value !== undefined && exerciseToEdit.weight[0].value !== ''
      ? String(exerciseToEdit.weight[0].value)
      : ''
  )
  const [notes, setNotes] = useState(exerciseToEdit?.notes ?? '')
  const [warning, setWarning] = useState('')

  const normalizedName = name.trim()
  const normalizedSets = sets.trim()
  const normalizedReps = reps.trim()
  const normalizedWeight = weight.trim()
  const normalizedNotes = notes.trim()

  const submitExercise = () => {
    if (!normalizedName) {
      setWarning('O nome do exercício é obrigatório.')
      return setTimeout(() => setWarning(''), 4000)
    }

    if (exerciseType === 'Força' && !normalizedSets) {
      setWarning('O número de séries é obrigatório.')
      return setTimeout(() => setWarning(''), 4000)
    }

    if (exerciseType === 'Força' && !normalizedReps) {
      setWarning('O número de repetições é obrigatório.')
      return setTimeout(() => setWarning(''), 4000)
    }

    if (exerciseType === 'Cardio' && !duration.trim()) {
      setWarning('A duração é obrigatória.')
      return setTimeout(() => setWarning(''), 4000)
    }

    const currentTraining = training.find((t) => t.id === idTraining)

    const hasExercise = currentTraining?.exercises.some(
      (exercise) =>
        exercise.name.trim().toLowerCase() === normalizedName.toLowerCase() && exercise.id !== exerciseToEdit?.id
    )

    if (hasExercise) {
      setWarning('Já existe um exercício com esse nome.')
      return setTimeout(() => setWarning(''), 4000)
    }

    const currentWeightHistory = exerciseToEdit?.weight ?? []
    const currentWeightValue = currentWeightHistory[0]?.value
    const nextWeightValue = normalizedWeight
      ? exerciseType === 'Força'
        ? Number(normalizedWeight)
        : normalizedWeight
      : undefined

    const updatedWeightHistory = (() => {
      if (!exerciseToEdit)
        return nextWeightValue !== undefined ? [{ value: nextWeightValue, date: new Date().toISOString() }] : []

      if (nextWeightValue === undefined || currentWeightValue === nextWeightValue) return currentWeightHistory

      return [{ value: nextWeightValue, date: new Date().toISOString() }, ...currentWeightHistory]
    })()

    const exercisePayload = {
      type: exerciseType,
      id: exerciseToEdit?.id ?? crypto.randomUUID(),
      name: normalizedName,
      sets: Number(normalizedSets),
      reps: Number(normalizedReps),
      duration: duration.trim(),
      weight: updatedWeightHistory,
      notes: normalizedNotes || undefined,
    }

    if (exerciseToEdit) editExercise(idTraining, exerciseToEdit.id, exercisePayload)
    if (!exerciseToEdit) addExercise(idTraining, exercisePayload)

    setExerciseType('Força')
    setName('')
    setSets('')
    setReps('')
    setDuration('')
    setWeight('')
    setNotes('')
    setWarning('')
    setShowModal(false)
  }

  return (
    <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
      <div className={styles.content}>
        <HeaderPage
          eyebrow={exerciseToEdit ? 'Exercício existente' : 'Novo exercício'}
          title={exerciseToEdit ? 'Editar exercício' : 'Cadastrar exercício'}
          text="Preencha os dados principais para manter o treino consistente e fácil de revisar."
        />

        <div className={styles.formCard}>
          <div className={styles.form}>
            <div className={styles.inputContainer}>
              <span id="exercise-type-label" className={styles.label}>
                Tipo do exercício
              </span>

              <div className={styles.exerciseTypeList} role="group" aria-labelledby="exercise-type-label">
                <button
                  type="button"
                  className={[styles.exerciseTypeItem, exerciseType === 'Força' ? styles.active : ''].join(' ')}
                  aria-pressed={exerciseType === 'Força'}
                  onClick={() => setExerciseType('Força')}
                >
                  Força
                </button>
                <button
                  type="button"
                  className={[styles.exerciseTypeItem, exerciseType === 'Cardio' ? styles.active : ''].join(' ')}
                  aria-pressed={exerciseType === 'Cardio'}
                  onClick={() => setExerciseType('Cardio')}
                >
                  Cardio
                </button>
              </div>
            </div>

            <Input
              label="Nome do exercício"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={exerciseType === 'Força' ? 'Ex.: agachamento, supino reto' : 'Ex.: corrida, ciclismo'}
            />

            {exerciseType === 'Força' && (
              <div className={styles.row}>
                <Input
                  label="Séries"
                  name="sets"
                  type="number"
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  placeholder="Ex.: 4"
                />

                <Input
                  label="Repetições"
                  name="reps"
                  type="number"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  placeholder="Ex.: 12"
                />
              </div>
            )}

            {exerciseType === 'Cardio' && (
              <Input
                label={'Duração'}
                name="duration"
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="Ex.: 30 min"
              />
            )}

            <Input
              label={exerciseType === 'Força' ? 'Carga' : 'Intensidade'}
              name="weight"
              type={exerciseType === 'Força' ? 'number' : 'text'}
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder={exerciseType === 'Força' ? 'Ex.: 40 kg' : 'Ex.: alta, média, baixa, 7 km/h'}
            />

            <Textarea
              label="Observações"
              optionalLabel="(opcional)"
              name="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: subir carga no próximo treino"
            />

            {!!warning && <p className={styles.warning}>{warning}</p>}
          </div>

          <div className={styles.buttons}>
            <button className={styles.button} onClick={submitExercise}>
              {exerciseToEdit ? 'Salvar alterações' : 'Salvar'}
            </button>

            <button className={`${styles.cancelButton} ${styles.button}`} onClick={() => setShowModal(false)}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
