import styles from './styles.module.scss'

interface HeaderPageProps {
  eyebrow: string
  title?: string
  text: string
}

export const HeaderPage = ({ eyebrow, title, text }: HeaderPageProps) => {
  if (!eyebrow && !text) return null

  return (
    <div className={styles.container}>
      <span className={styles.eyebrow}>{eyebrow}</span>
      {title && <h1 className={styles.title}>{title}</h1>}
      <p className={styles.text}>{text}</p>
    </div>
  )
}
