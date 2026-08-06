import { useState } from 'react'
import { Modal } from '..'
import { useTraining, type Exercise } from '../../states'
import styles from './styles.module.scss'

interface AddExerciseProps {
  showModal: boolean
  setShowModal: (value: boolean) => void
  idTraining: string
  exerciseToEdit?: Exercise | null
}

export const AddExercise = ({ showModal, setShowModal, idTraining, exerciseToEdit = null }: AddExerciseProps) => {
  const { training, addExercise, editExercise } = useTraining()

  const [name, setName] = useState(exerciseToEdit?.name ?? '')
  const [sets, setSets] = useState(exerciseToEdit ? String(exerciseToEdit.sets) : '')
  const [reps, setReps] = useState(exerciseToEdit ? String(exerciseToEdit.reps) : '')
  const [weight, setWeight] = useState(exerciseToEdit?.weight?.[0]?.value ? String(exerciseToEdit.weight[0].value) : '')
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

    if (!normalizedSets) {
      setWarning('O número de séries é obrigatório.')
      return setTimeout(() => setWarning(''), 4000)
    }

    if (!normalizedReps) {
      setWarning('O número de repetições é obrigatório.')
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
    const nextWeightValue = normalizedWeight ? Number(normalizedWeight) : undefined

    const updatedWeightHistory = (() => {
      if (!exerciseToEdit)
        return nextWeightValue !== undefined ? [{ value: nextWeightValue, date: new Date().toISOString() }] : []

      if (nextWeightValue === undefined || currentWeightValue === nextWeightValue) return currentWeightHistory

      return [{ value: nextWeightValue, date: new Date().toISOString() }, ...currentWeightHistory]
    })()

    const exercisePayload = {
      id: exerciseToEdit?.id ?? crypto.randomUUID(),
      name: normalizedName,
      sets: Number(normalizedSets),
      reps: Number(normalizedReps),
      weight: updatedWeightHistory,
      notes: normalizedNotes || undefined,
    }

    if (exerciseToEdit) editExercise(idTraining, exerciseToEdit.id, exercisePayload)
    if (!exerciseToEdit) addExercise(idTraining, exercisePayload)

    setName('')
    setSets('')
    setReps('')
    setWeight('')
    setNotes('')
    setWarning('')
    setShowModal(false)
  }

  return (
    <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
      <div className={styles.content}>
        <div className={styles.hero}>
          <span className={styles.eyebrow}>{exerciseToEdit ? 'Exercício existente' : 'Novo exercício'}</span>
          <h2 className={styles.title}>{exerciseToEdit ? 'Editar exercício' : 'Cadastrar exercício'}</h2>
          <p className={styles.description}>
            Preencha os dados principais para manter o treino consistente e fácil de revisar.
          </p>
        </div>

        <div className={styles.formCard}>
          <div className={styles.form}>
            <div className={styles.inputContainer}>
              <label className={styles.label} htmlFor="name">
                Nome do exercício
              </label>
              <input
                className={styles.input}
                type="text"
                name="name"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Agachamento, Supino reto"
              />
            </div>

            <div className={styles.row}>
              <div className={`${styles.inputContainer} ${styles.setsContainer}`}>
                <label className={styles.label} htmlFor="sets">
                  Séries
                </label>
                <input
                  className={styles.input}
                  type="number"
                  name="sets"
                  id="sets"
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  placeholder="Ex.: 4"
                />
              </div>

              <div className={`${styles.inputContainer} ${styles.repsContainer}`}>
                <label className={styles.label} htmlFor="reps">
                  Repetições
                </label>
                <input
                  className={styles.input}
                  type="number"
                  name="reps"
                  id="reps"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  placeholder="Ex.: 12"
                />
              </div>
            </div>

            <div className={styles.inputContainer}>
              <label className={styles.label} htmlFor="weight">
                Carga <span className={styles.optional}>(opcional)</span>
              </label>
              <input
                className={styles.input}
                type="number"
                name="weight"
                id="weight"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="Ex.: 40 kg"
              />
            </div>

            <div className={styles.inputContainer}>
              <label className={styles.label} htmlFor="notes">
                Observações <span className={styles.optional}>(opcional)</span>
              </label>
              <textarea
                rows={4}
                className={styles.textarea}
                name="notes"
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: subir carga no próximo treino"
              />
            </div>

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
