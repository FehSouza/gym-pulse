import styles from './styles.module.scss'

interface InputProps {
  label: string
  optionalLabel?: string
  name: string
  type: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export const Input = ({ label, optionalLabel, name, type, placeholder, value, onChange }: InputProps) => {
  return (
    <div className={styles.container}>
      <label className={styles.label} htmlFor={name}>
        {label} {optionalLabel && <span className={styles.optional}>{optionalLabel}</span>}
      </label>
      <input
        className={styles.input}
        type={type}
        name={name}
        id={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  )
}
