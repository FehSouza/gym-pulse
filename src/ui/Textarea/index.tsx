import styles from './styles.module.scss'

interface TextareaProps {
  label: string
  optionalLabel?: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
}

export const Textarea = ({ label, optionalLabel, name, value, onChange, placeholder }: TextareaProps) => {
  return (
    <div className={styles.inputContainer}>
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
