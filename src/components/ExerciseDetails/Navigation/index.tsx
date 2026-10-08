import SkipNextIcon from '@mui/icons-material/SkipNext'
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious'
import styles from './styles.module.scss'

interface NavigationProps {
  isFirst: boolean
  isLast: boolean
  progress: number
  onPrevious: () => void
  onNext: () => void
  onFinish: () => void
}

export const Navigation = ({
  isFirst,
  isLast,
  progress,
  onPrevious,
  onNext,
  onFinish,
}: NavigationProps) => (
  <div className={styles.buttonsContainer}>
    <button className={styles.secondaryButton} onClick={onPrevious} disabled={isFirst}>
      <SkipPreviousIcon /> Anterior
    </button>

    {isLast ? (
      <button className={styles.primaryButton} onClick={onFinish}>
        {progress === 100 ? 'Encerrar sessão' : 'Voltar para o início'}
      </button>
    ) : (
      <button className={styles.primaryButton} onClick={onNext}>
        Próximo <SkipNextIcon />
      </button>
    )}
  </div>
)
