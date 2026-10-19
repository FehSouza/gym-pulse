import CloseIcon from '@mui/icons-material/Close'
import SaveIcon from '@mui/icons-material/Save'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTraining } from '../../states'
import { Input } from '../../ui'
import { temporaryMessage } from '../../utils'
import styles from './styles.module.scss'

interface AddTrainingProps {
  id?: string
  trainingName: string
  setTrainingName: (value: string) => void
}

export const AddTraining = ({ id, trainingName, setTrainingName }: AddTrainingProps) => {
  const navigate = useNavigate()
  const { training, addTraining, editTraining } = useTraining()
  const [warning, setWarning] = useState('')

  const currentTraining = training.find((item) => item.id === id)
  const normalizedTrainingName = trainingName.trim()
  const originalTrainingName = currentTraining?.name.trim() ?? ''
  const isSaveDisabled = !normalizedTrainingName || normalizedTrainingName === originalTrainingName

  const submitTraining = () => {
    const trainingIdToPersist = id

    if (isSaveDisabled) return

    if (!normalizedTrainingName)
      return temporaryMessage({ message: 'O nome do treino é obrigatório.', setStatus: setWarning })

    const hasTraining = training.some((t) => {
      if (t.id === trainingIdToPersist) return false
      return t.name.trim().toLowerCase() === normalizedTrainingName.toLowerCase()
    })

    if (hasTraining) return temporaryMessage({ message: 'Já existe um treino com esse nome.', setStatus: setWarning })

    if (!trainingIdToPersist) {
      const newTrainingId = crypto.randomUUID()
      addTraining({ name: normalizedTrainingName, id: newTrainingId, exercises: [] })
      setWarning('')
      return navigate({ to: '/treino/$id', params: { id: newTrainingId }, search: { openExercise: undefined } })
    }

    editTraining(trainingIdToPersist, { name: normalizedTrainingName })
    setWarning('')
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Detalhes do treino</h2>

      <Input
        label="Nome do treino"
        name="trainingName"
        type="text"
        value={trainingName}
        onChange={(e) => setTrainingName(e.target.value)}
        placeholder="Ex.: Segunda-feira, Upper A, Pernas"
      />

      {!!warning && <p className={styles.warning}>{warning}</p>}

      <div className={styles.actions}>
        <button className={styles.primaryButton} onClick={submitTraining} disabled={isSaveDisabled}>
          <SaveIcon /> Salvar
        </button>

        <button className={styles.ghostButton} onClick={() => navigate({ to: '/' })}>
          <CloseIcon /> Cancelar
        </button>
      </div>
    </div>
  )
}
