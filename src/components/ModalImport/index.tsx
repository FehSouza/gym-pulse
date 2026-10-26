import CloseIcon from '@mui/icons-material/Close'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import { useState } from 'react'
import { useTraining, type Training } from '../../states'
import { Input } from '../../ui'
import { temporaryMessage } from '../../utils'
import { HeaderPage } from '../HeaderPage'
import { Modal } from '../Modal'
import styles from './styles.module.scss'

interface ModalImportProps {
  showModal: boolean
  setShowModal: (show: boolean) => void
  setWarning: (warning: string) => void
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isTraining = (value: unknown): value is Training => {
  if (!isRecord(value)) return false

  const { id, name, exercises, session } = value

  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    !Array.isArray(exercises) ||
    !isRecord(session) ||
    typeof session.lastResetWeekKey !== 'string' ||
    !isRecord(session.completedSetsByExerciseId)
  )
    return false

  const validExercises = exercises.every((exercise) => {
    if (!isRecord(exercise)) return false

    return (
      typeof exercise.id === 'string' &&
      (exercise.type === 'strength' || exercise.type === 'cardio') &&
      typeof exercise.name === 'string' &&
      typeof exercise.sets === 'number' &&
      typeof exercise.reps === 'number' &&
      typeof exercise.duration === 'string' &&
      Array.isArray(exercise.weight) &&
      exercise.weight.every(
        (weight) =>
          isRecord(weight) &&
          (weight.value === undefined || typeof weight.value === 'number' || typeof weight.value === 'string') &&
          (weight.date === undefined || typeof weight.date === 'string')
      ) &&
      (exercise.notes === undefined || typeof exercise.notes === 'string')
    )
  })

  const validCompletedSets = Object.values(session.completedSetsByExerciseId).every(
    (sets) => Array.isArray(sets) && sets.every((set) => typeof set === 'boolean')
  )

  return validExercises && validCompletedSets
}

export const ModalImport = ({ showModal, setShowModal, setWarning }: ModalImportProps) => {
  const { importTraining } = useTraining()
  const [importedText, setImportedText] = useState('')
  const [importedWarning, setImportedWarning] = useState('')

  if (!showModal) return null

  const handleClose = () => {
    setImportedText('')
    setImportedWarning('')
    setShowModal(false)
  }

  const handleImport = () => {
    if (!importedText)
      return temporaryMessage({ message: 'Nenhum treino foi colado para a importação.', setStatus: setImportedWarning })

    let parsedTraining: unknown

    try {
      parsedTraining = JSON.parse(importedText)
    } catch {
      return temporaryMessage({ message: 'O texto colado não é um JSON válido.', setStatus: setImportedWarning })
    }

    if (!Array.isArray(parsedTraining) || !parsedTraining.every(isTraining))
      return temporaryMessage({ message: 'O JSON não está no formato esperado.', setStatus: setImportedWarning })

    if (parsedTraining.length === 0)
      return temporaryMessage({ message: 'O treino colado está vazio.', setStatus: setImportedWarning })

    importTraining(parsedTraining)
    handleClose()
    temporaryMessage({ message: 'Treino importado com sucesso!', setStatus: setWarning })
  }

  return (
    <Modal isOpen={showModal} onClose={handleClose}>
      <HeaderPage
        eyebrow="Importação"
        title="Importar treino"
        text="Cole abaixo os dados do treino para adicioná-lo à sua lista."
      />

      <div className={styles.inputContainer}>
        <Input
          label="Treino"
          name="training"
          type="string"
          placeholder="Cole o treino aqui"
          value={importedText}
          onChange={(e) => setImportedText(e.target.value)}
        />

        {importedWarning && <p className={styles.warning}>{importedWarning}</p>}
      </div>

      <div className={styles.modalActions}>
        <button className={styles.button} onClick={handleImport}>
          <FileDownloadIcon /> Importar
        </button>

        <button className={`${styles.cancelButton} ${styles.button}`} onClick={handleClose}>
          <CloseIcon /> Cancelar
        </button>
      </div>
    </Modal>
  )
}
