import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTraining } from '../../states'
import styles from './index.module.scss'

export const AddTraining = () => {
  const navigate = useNavigate()
  const { training, addTraining } = useTraining()
  const [trainingName, setTrainingName] = useState('')
  const [warning, setWarning] = useState('')

  const createTraining = (redirect: string) => {
    if (!trainingName) {
      setWarning('O nome do treino é obrigatório.')
      return setTimeout(() => setWarning(''), 3000)
    }

    const hasTraining = training?.some((t) => t.name.toLowerCase() === trainingName.trim().toLowerCase())
    if (hasTraining) {
      setWarning('Já existe um treino com esse nome.')
      return setTimeout(() => setWarning(''), 3000)
    }

    addTraining({ name: trainingName.trim(), id: crypto.randomUUID(), exercises: [] })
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
          <button className={styles.button} onClick={() => createTraining('/cadastrar-exercicio')}>
            Salvar e cadastrar exercício
          </button>

          <button className={styles.button} onClick={() => createTraining('/')}>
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
