import FileDownloadIcon from '@mui/icons-material/FileDownload'
import FileUploadIcon from '@mui/icons-material/FileUpload'
import { useState } from 'react'
import { useTraining } from '../../states'
import styles from './styles.module.scss'

export const ImportExportTraining = () => {
  const { training, importTraining } = useTraining()
  const [warning, setWarning] = useState('')

  const message = (text: string) => {
    setWarning(text)
    setTimeout(() => setWarning(''), 4000)
  }

  const handleExport = () => {
    navigator.clipboard
      .writeText(JSON.stringify(training))
      .then(() => message('Treino copiado para a área de transferência!'))
      .catch((error) => {
        console.error('Erro ao copiar:', error)
        message('Erro ao copiar para a área de transferência.')
      })
  }

  const handleImport = () => {
    const importedText = prompt('Cole o treino aqui:')
    if (importedText) {
      try {
        const importedTraining = JSON.parse(importedText)
        importTraining(importedTraining)
        message('Treino importado com sucesso!')
      } catch (error) {
        console.error('Erro ao importar:', error)
        message('Erro ao importar o treino.')
      }
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.wrapperButtons}>
        {!!training?.length && (
          <button className={styles.secondaryButton} onClick={handleExport}>
            <FileUploadIcon /> Exportar treino
          </button>
        )}

        <button className={styles.secondaryButton} onClick={handleImport}>
          <FileDownloadIcon /> Importar treino
        </button>
      </div>

      <p className={styles.warning}>{warning}</p>
    </div>
  )
}
