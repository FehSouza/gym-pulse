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
  const [weight, setWeight] = useState(exerciseToEdit?.weight ? String(exerciseToEdit.weight) : '')
  const [notes, setNotes] = useState(exerciseToEdit?.notes ?? '')
  const [warning, setWarning] = useState<{
    name?: string
    sets?: string
    reps?: string
    weight?: string
    notes?: string
    exercise?: string
  }>({})

  const normalizedName = name.trim()
  const normalizedSets = sets.trim()
  const normalizedReps = reps.trim()
  const isSaveDisabled = !normalizedName || !normalizedSets || !normalizedReps

  const submitExercise = () => {
    const normalizedWeight = weight.trim()
    const normalizedNotes = notes.trim()

    if (isSaveDisabled) return

    if (!normalizedName) {
      setWarning((prev) => ({ ...prev, name: 'O nome é obrigatório.' }))
      setTimeout(() => setWarning((prev) => ({ ...prev, name: undefined })), 4000)
    }

    if (!normalizedSets) {
      setWarning((prev) => ({ ...prev, sets: 'O número de séries é obrigatório.' }))
      setTimeout(() => setWarning((prev) => ({ ...prev, sets: undefined })), 4000)
    }

    if (!normalizedReps) {
      setWarning((prev) => ({ ...prev, reps: 'O número de repetições é obrigatório.' }))
      setTimeout(() => setWarning((prev) => ({ ...prev, reps: undefined })), 4000)
    }

    if (!normalizedName || !normalizedSets || !normalizedReps) return

    const currentTraining = training.find((t) => t.id === idTraining)
    const hasExercise = currentTraining?.exercises.some(
      (exercise) =>
        exercise.name.trim().toLowerCase() === normalizedName.toLowerCase() && exercise.id !== exerciseToEdit?.id
    )

    if (hasExercise) {
      setWarning((prev) => ({ ...prev, exercise: 'Já existe um exercício com esse nome.' }))
      return setTimeout(() => setWarning((prev) => ({ ...prev, exercise: undefined })), 4000)
    }

    const exercisePayload = {
      id: exerciseToEdit?.id ?? crypto.randomUUID(),
      name: normalizedName,
      sets: Number(normalizedSets),
      reps: Number(normalizedReps),
      weight: normalizedWeight ? Number(normalizedWeight) : undefined,
      notes: normalizedNotes || undefined,
    }

    if (exerciseToEdit) editExercise(idTraining, exerciseToEdit.id, exercisePayload)
    if (!exerciseToEdit) addExercise(idTraining, exercisePayload)

    setName('')
    setSets('')
    setReps('')
    setWeight('')
    setNotes('')
    setWarning({})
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

              {!!warning.name && <p className={styles.warning}>{warning.name}</p>}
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

                {!!warning.sets && <p className={styles.warning}>{warning.sets}</p>}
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

                {!!warning.reps && <p className={styles.warning}>{warning.reps}</p>}
              </div>
            </div>

            <div className={styles.inputContainer}>
              <label className={styles.label} htmlFor="weight">
                Carga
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

              {!!warning.weight && <p className={styles.warning}>{warning.weight}</p>}
            </div>

            <div className={styles.inputContainer}>
              <label className={styles.label} htmlFor="notes">
                Observações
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

              {!!warning.notes && <p className={styles.warning}>{warning.notes}</p>}
            </div>

            {!!warning.exercise && <p className={styles.warning}>{warning.exercise}</p>}
          </div>

          <div className={styles.buttons}>
            <button className={styles.button} onClick={submitExercise} disabled={isSaveDisabled}>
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
