import styles from './styles.module.scss'

interface TextareaProps {
  label: string
  optionalLabel?: string
  name: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
}

export const Textarea = ({ label, optionalLabel, name, placeholder, value, onChange }: TextareaProps) => {
  return (
    <div className={styles.container}>
      <label className={styles.label} htmlFor={name}>
        {label} {optionalLabel && <span className={styles.optional}>{optionalLabel}</span>}
      </label>
      <textarea
        rows={4}
        className={styles.textarea}
        name={name}
        id={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  )
}
