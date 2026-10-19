import FileDownloadIcon from '@mui/icons-material/FileDownload'
import FileUploadIcon from '@mui/icons-material/FileUpload'
import { useState } from 'react'
import { useTraining } from '../../states'
import { temporaryMessage } from '../../utils'
import { ModalImport } from '../ModalImport'
import styles from './styles.module.scss'

export const ImportExportTraining = () => {
  const { training } = useTraining()
  const [showModal, setShowModal] = useState(false)
  const [warning, setWarning] = useState('')

  const handleExport = () => {
    navigator.clipboard
      .writeText(JSON.stringify(training))
      .then(() => temporaryMessage({ message: 'Treino copiado para área de transferência!', setStatus: setWarning }))
      .catch((error) => {
        console.error('Erro ao copiar:', error)
        temporaryMessage({ message: 'Erro ao copiar para área de transferência.', setStatus: setWarning })
      })
  }

  return (
    <div className={styles.container}>
      <div className={`${styles.wrapperButtons} ${training?.length ? styles.withExport : ''}`}>
        {!!training?.length && (
          <button className={styles.secondaryButton} onClick={handleExport}>
            <FileUploadIcon /> Exportar treino
          </button>
        )}

        <button className={styles.secondaryButton} onClick={() => setShowModal(true)}>
          <FileDownloadIcon /> Importar treino
        </button>
      </div>

      <ModalImport showModal={showModal} setShowModal={setShowModal} setWarning={setWarning} />

      <p className={styles.warning}>{warning}</p>
    </div>
  )
}
