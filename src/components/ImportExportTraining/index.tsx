import { useTraining } from '../../states'
import styles from './styles.module.scss'

export const ImportExportTraining = () => {
  const { training, importTraining } = useTraining()

  const exportTraining = () => {
    navigator.clipboard
      .writeText(JSON.stringify(training))
      .then(() => console.log('Texto copiado!'))
      .catch((error) => console.error('Erro ao copiar:', error))
    // Implement export functionality here
  }

  const handleImportTraining = () => {
    const importedText = prompt('Cole o treino aqui:')
    if (importedText) {
      try {
        const importedTraining = JSON.parse(importedText)
        console.log('Treino importado:', importedTraining)
        importTraining(importedTraining)
      } catch (error) {
        console.error('Erro ao importar:', error)
      }
    }
    // Implement import functionality here
  }

  return (
    <div className={styles.container}>
      {!!training?.length && (
        <button className={styles.secondaryButton} onClick={exportTraining}>
          Exportar treino
        </button>
      )}

      <button className={styles.secondaryButton} onClick={handleImportTraining}>
        Importar treino
      </button>
    </div>
  )
}
