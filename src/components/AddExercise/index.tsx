import CloseIcon from '@mui/icons-material/Close'
import SaveIcon from '@mui/icons-material/Save'
import { useState } from 'react'
import { ExerciseSelect, HeaderPage, Modal } from '..'
import { useTraining, type Exercise } from '../../states'
import { Input, Textarea } from '../../ui'
import { temporaryMessage } from '../../utils'
import styles from './styles.module.scss'

interface AddExerciseProps {
  showModal: boolean
  setShowModal: (value: boolean) => void
  idTraining: string
  exerciseEdit?: Exercise | null
}

export const AddExercise = ({ showModal, setShowModal, idTraining, exerciseEdit = null }: AddExerciseProps) => {
  const { training, addExercise, editExercise } = useTraining()
  const [exerciseType, setExerciseType] = useState(exerciseEdit?.type ?? 'strength')
  const [name, setName] = useState(exerciseEdit?.name ?? '')
  const [sets, setSets] = useState(exerciseEdit ? String(exerciseEdit.sets) : '')
  const [reps, setReps] = useState(exerciseEdit ? String(exerciseEdit.reps) : '')
  const [duration, setDuration] = useState(exerciseEdit?.duration ?? '')
  const [weight, setWeight] = useState(exerciseEdit?.weight?.[0]?.value ? String(exerciseEdit.weight[0].value) : '')
  const [notes, setNotes] = useState(exerciseEdit?.notes ?? '')
  const [warning, setWarning] = useState('')

  const normalizedName = name.trim()
  const normalizedSets = sets.trim()
  const normalizedReps = reps.trim()
  const normalizedDuration = duration.trim()
  const normalizedWeight = weight.trim()
  const normalizedNotes = notes.trim()

  const isStrength = exerciseType === 'strength'
  const isCardio = exerciseType === 'cardio'

  const submitExercise = () => {
    if (!normalizedName)
      return temporaryMessage({ message: 'O nome do exercício é obrigatório.', setStatus: setWarning })
    if (isStrength && !normalizedSets)
      return temporaryMessage({ message: 'O número de séries é obrigatório.', setStatus: setWarning })
    if (isStrength && !normalizedReps)
      return temporaryMessage({ message: 'O número de repetições é obrigatório.', setStatus: setWarning })
    if (isStrength && !!normalizedWeight && Number(normalizedWeight) <= 0)
      return temporaryMessage({ message: 'O peso deve ser maior que zero.', setStatus: setWarning })
    if (isCardio && !normalizedDuration)
      return temporaryMessage({ message: 'O tempo de duração é obrigatório.', setStatus: setWarning })

    const currentTraining = training.find((t) => t.id === idTraining)

    const hasExercise = currentTraining?.exercises?.some(
      (e) => e.name.trim().toLowerCase() === normalizedName.toLowerCase() && e.id !== exerciseEdit?.id
    )
    if (hasExercise)
      return temporaryMessage({ message: 'Já existe um exercício com esse nome.', setStatus: setWarning })

    const currentWeightHistory = exerciseEdit?.weight ?? []
    const currentWeightValue = currentWeightHistory[0]?.value

    const updatedWeightHistory = () => {
      if (!exerciseEdit) return normalizedWeight ? [{ value: normalizedWeight, date: new Date().toISOString() }] : []
      if (!normalizedWeight || currentWeightValue == normalizedWeight) return currentWeightHistory
      return [{ value: normalizedWeight, date: new Date().toISOString() }, ...currentWeightHistory]
    }

    const exercisePayload = {
      id: exerciseEdit?.id ?? crypto.randomUUID(),
      type: exerciseType,
      name: normalizedName,
      sets: Number(normalizedSets),
      reps: Number(normalizedReps),
      duration: normalizedDuration,
      weight: updatedWeightHistory(),
      notes: normalizedNotes || undefined,
    }

    if (exerciseEdit) editExercise(idTraining, exerciseEdit.id, exercisePayload)
    if (!exerciseEdit) addExercise(idTraining, exercisePayload)

    setExerciseType('strength')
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
      <HeaderPage
        eyebrow={exerciseEdit ? 'Exercício existente' : 'Novo exercício'}
        title={exerciseEdit ? 'Editar exercício' : 'Cadastrar exercício'}
        text="Preencha os dados principais para manter o treino consistente e fácil de revisar."
      />

      <div className={styles.form}>
        <div className={styles.typeContent}>
          <span className={styles.label}>Tipo do exercício</span>

          <div className={styles.row}>
            <button
              className={[styles.typeItem, isStrength ? styles.active : ''].join(' ')}
              aria-pressed={isStrength}
              onClick={() => setExerciseType('strength')}
            >
              Força
            </button>
            <button
              className={[styles.typeItem, isCardio ? styles.active : ''].join(' ')}
              aria-pressed={isCardio}
              onClick={() => setExerciseType('cardio')}
            >
              Cardio
            </button>
          </div>
        </div>

        <ExerciseSelect
          training={training}
          value={name}
          onChange={setName}
          isCardio={isCardio}
          onSelect={(exercise) => {
            setName(exercise.name)
            setReps(exercise.reps.toString())
            setSets(exercise.sets.toString())
            setWeight(exercise.weight?.[0]?.value?.toString() || '')
          }}
        />

        {isStrength && (
          <div className={styles.row}>
            <Input
              label="Séries"
              name="sets"
              type="number"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
              placeholder="Ex.: 3"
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

        {isCardio && (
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
          label={isStrength ? 'Carga' : 'Intensidade'}
          optionalLabel={isStrength ? '(kg)' : undefined}
          name="weight"
          type={isStrength ? 'number' : 'text'}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          placeholder={isStrength ? 'Ex.: 40' : 'Ex.: alta, média, baixa, 7 km/h'}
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

        <div className={styles.buttons}>
          <button className={styles.button} onClick={submitExercise}>
            <SaveIcon /> Salvar
          </button>

          <button className={`${styles.cancelButton} ${styles.button}`} onClick={() => setShowModal(false)}>
            <CloseIcon /> Cancelar
          </button>
        </div>
      </div>
    </Modal>
  )
}
