import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTraining } from '../../states'
import styles from './index.module.scss'

interface AddTrainingProps {
  id?: string
}

export const AddTraining = ({ id }: AddTrainingProps) => {
  const navigate = useNavigate()
  const { training, addTraining, editTraining } = useTraining()
  const [trainingName, setTrainingName] = useState(() => {
    if (!id) return ''
    return training.find((t) => t.id === id)?.name ?? ''
  })
  const [warning, setWarning] = useState('')

  const submitTraining = (redirect: string) => {
    const normalizedTrainingName = trainingName.trim()

    if (!normalizedTrainingName) {
      setWarning('O nome do treino é obrigatório.')
      return setTimeout(() => setWarning(''), 3000)
    }

    const hasTraining = training.some((t) => {
      if (t.id === id) return false

      return t.name.trim().toLowerCase() === normalizedTrainingName.toLowerCase()
    })

    if (hasTraining) {
      setWarning('Já existe um treino com esse nome.')
      return setTimeout(() => setWarning(''), 3000)
    }

    if (!id) addTraining({ name: normalizedTrainingName, id: crypto.randomUUID(), exercises: [] })
    if (id) editTraining(id, { name: normalizedTrainingName })
    setTrainingName('')
    setWarning('')
    navigate({ to: redirect })
  }

  return (
    <main className={styles.container}>
      <section className={styles.content}>
        <h2 className={styles.title}>Cadastro de Treino</h2>

        <div className={styles.inputContainer}>
          <input
            className={styles.input}
            type="text"
            name="trainingName"
            id="trainingName"
            value={trainingName}
            onChange={(e) => setTrainingName(e.target.value)}
            placeholder="Nome do treino"
          />

          {!!warning && <p className={styles.warning}>{warning}</p>}
        </div>

        <div className={styles.buttons}>
          <button className={styles.button} onClick={() => submitTraining('/cadastrar-exercicio')}>
            Salvar e cadastrar exercício
          </button>

          <button className={styles.button} onClick={() => submitTraining('/')}>
            Salvar e voltar para tela inicial
          </button>

          <button className={`${styles.cancelButton} ${styles.button}`} onClick={() => navigate({ to: '/' })}>
            Cancelar
          </button>
        </div>
      </section>
    </main>
  )
}
