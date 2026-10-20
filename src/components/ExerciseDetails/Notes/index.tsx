import SaveIcon from '@mui/icons-material/Save'
import type { Exercise } from '../../../states'
import styles from './styles.module.scss'

interface NotesProps {
  exercise: Exercise
  value: string
  onChange: (value: string) => void
  onSave: () => void
  isSaveDisabled: boolean
  feedback: string
}

export const Notes = ({ exercise, value, onChange, onSave, isSaveDisabled, feedback }: NotesProps) => (
  <div className={styles.notesPanel}>
    <label className={styles.sectionHeading} htmlFor={`notes-${exercise.id}`}>
      <h4>Observações</h4>
    </label>
    <textarea
      id={`notes-${exercise.id}`}
      className={styles.notesInput}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Ex.: aumentar a carga na próxima sessão"
      rows={exercise.notes?.trim() ? 2 : 1}
    />
    <button className={styles.secondaryButton} onClick={onSave} disabled={isSaveDisabled}>
      <SaveIcon /> Salvar observação
    </button>

    {!!feedback && <p className={styles.feedback}>{feedback}</p>}
  </div>
)
