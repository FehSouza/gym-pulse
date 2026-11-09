import { useEffect, useRef, useState } from 'react'
import type { Exercise } from '../../states'
import styles from './styles.module.scss'

interface ExerciseSelectProps {
  training: { exercises: Exercise[] }[]
  value: string
  onChange: (value: string) => void
  onSelect: (exercise: Exercise) => void
  isCardio: boolean
}

export const ExerciseSelect = ({ training, value, onChange, onSelect, isCardio }: ExerciseSelectProps) => {
  const [showList, setShowList] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const seenNames = new Set<string>()

  useEffect(() => {
    if (!showList) return

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setShowList(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [showList])

  const uniqueExercises = (training ?? [])
    .flatMap(({ exercises }) => exercises)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .filter((exercise) => {
      const name = exercise.name.trim().toLowerCase()
      if (seenNames.has(name)) return false
      seenNames.add(name)
      return true
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

  const searchTerm = value.trim().toLocaleLowerCase('pt-BR')
  const filteredExercises = uniqueExercises.filter(
    (exercise) =>
      exercise.type === (isCardio ? 'cardio' : 'strength') &&
      exercise.name.toLocaleLowerCase('pt-BR').includes(searchTerm)
  )

  const selectExercise = (exercise: Exercise) => {
    onSelect(exercise)
    setShowList(false)
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value)
    setShowList(true)
  }

  return (
    <div ref={containerRef} className={styles.container}>
      <label className={styles.label} htmlFor="name">
        Nome do exercício
      </label>
      <div className={styles.inputContainer}>
        <input
          className={[styles.input, showList ? styles.active : ''].join(' ')}
          type="text"
          name="name"
          id="name"
          value={value}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList && filteredExercises.length > 0}
          aria-controls="exercise-suggestions"
          onChange={handleChange}
          placeholder={isCardio ? 'Ex.: corrida, ciclismo' : 'Ex.: agachamento, supino reto'}
        />
        {filteredExercises.length > 0 && (
          <button
            className={styles.selectButton}
            type="button"
            aria-expanded={showList}
            aria-label="Selecionar exercício existente"
            onClick={() => setShowList(!showList)}
          >
            Selecione
          </button>
        )}
      </div>

      {filteredExercises.length > 0 && showList && (
        <ul className={styles.list} id="exercise-suggestions" role="listbox">
          {filteredExercises.map((exercise) => (
            <li key={exercise.id} className={styles.listItem}>
              <button
                type="button"
                role="option"
                aria-selected="false"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectExercise(exercise)}
              >
                {exercise.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
