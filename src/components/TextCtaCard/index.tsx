import { Link } from '@tanstack/react-router'
import styles from './styles.module.scss'

interface TextCtaCardProps {
  title: string
  text: string
  textLink?: React.ReactNode | string
  linkTo?: string
}

export const TextCtaCard = ({ title, text, textLink, linkTo }: TextCtaCardProps) => {
  if (!title && !text) return null

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.text}>{text}</p>
      {linkTo && textLink && (
        <Link to={linkTo} className={styles.link}>
          {textLink}
        </Link>
      )}
    </div>
  )
}
