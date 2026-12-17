import SkipNextIcon from '@mui/icons-material/SkipNext'
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious'
import styles from './styles.module.scss'

interface NavigationProps {
  isFirst: boolean
  isLast: boolean
  onPrevious: () => void
  onNext: () => void
  onFinish: () => void
  onGoHome: () => void
}

export const Navigation = ({
  isFirst,
  isLast,
  onPrevious,
  onNext,
  onFinish,
  onGoHome,
}: NavigationProps) => (
  <div className={styles.navigationContainer}>
    <div className={styles.buttonsContainer}>
      <button className={styles.secondaryButton} onClick={onPrevious} disabled={isFirst}>
        <SkipPreviousIcon /> Anterior
      </button>

      <button className={styles.primaryButton} onClick={onNext} disabled={isLast}>
        Próximo <SkipNextIcon />
      </button>
    </div>

    <div className={styles.secondaryActions}>
      <button className={styles.finishButton} onClick={onFinish}>
        Encerrar sessão
      </button>

      <button className={styles.homeButton} onClick={onGoHome}>
        Voltar para o início
      </button>
    </div>
  </div>
)
