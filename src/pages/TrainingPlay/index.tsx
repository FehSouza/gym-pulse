import EditDocumentIcon from '@mui/icons-material/EditDocument'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ExerciseDetails, ExerciseRail, HeaderPage, ProgressCard, TextCtaCard } from '../../components'
import { useTraining } from '../../states'
import { getCompletedSetsCount, getExerciseReference, getExerciseSetTarget } from '../../utils'
import styles from './styles.module.scss'

interface TrainingPlayProps {
  id: string
}

export const TrainingPlay = ({ id }: TrainingPlayProps) => {
  const navigate = useNavigate()
  const {
    training,
    toggleExerciseSet,
    resetTrainingSession,
    syncTrainingSession,
    startTrainingSession,
    pauseTrainingSession,
    finishTrainingSession,
  } = useTraining()
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)

  const currentTraining = training.find((item) => item.id === id)
  const currentExercises = currentTraining?.exercises ?? []
  const currentExercisesTotal = currentExercises.length
  const completedSetsByExerciseId = currentTraining?.session.completedSetsByExerciseId ?? {}
  const completedExercisesCount = currentExercises.filter((exercise) => {
    const completedSets = completedSetsByExerciseId[exercise.id] ?? []
    return getCompletedSetsCount(completedSets) >= getExerciseSetTarget(exercise)
  }).length
  const progress = currentExercisesTotal ? Math.round((completedExercisesCount / currentExercisesTotal) * 100) : 0
  const resolvedExerciseIndex = currentExercisesTotal ? Math.min(currentExerciseIndex, currentExercisesTotal - 1) : 0

  useEffect(() => {
    syncTrainingSession(id)
    startTrainingSession(id)
    return () => pauseTrainingSession(id)
  }, [id, pauseTrainingSession, startTrainingSession, syncTrainingSession])

  useEffect(() => {
    if (!currentTraining?.session.startedAt || currentTraining.session.endedAt) return

    const intervalId = window.setInterval(() => setCurrentTime(Date.now()), 1000)
    return () => window.clearInterval(intervalId)
  }, [currentTraining?.session.endedAt, currentTraining?.session.startedAt])

  const resetSession = () => {
    resetTrainingSession(id)
    startTrainingSession(id)
    setCurrentExerciseIndex(0)
  }

  if (!currentTraining)
    return (
      <main className={styles.container}>
        <HeaderPage
          eyebrow="Treino indisponível"
          title="Modo treino"
          text="Esse treino não está mais disponível para execução."
        />
        <TextCtaCard
          title="Treino não encontrado"
          text="Volte para a tela inicial e escolha um treino válido."
          textLink="Voltar para a tela inicial"
          linkTo="/"
        />
      </main>
    )

  if (!currentExercisesTotal)
    return (
      <main className={styles.container}>
        <HeaderPage
          eyebrow="Modo treino"
          title={currentTraining.name}
          text="Passe pelos exercícios e marque as séries concluídas."
        />
        <TextCtaCard
          title="Sem exercícios para executar"
          text="Cadastre pelo menos um exercício antes de iniciar a sessão."
          textLink="Adicionar exercício"
          linkTo={`/treino/${id}?openExercise=true`}
        />
      </main>
    )

  const currentExercise = currentExercises[resolvedExerciseIndex]
  const exerciseReference = getExerciseReference(currentExercise, training, currentTraining.id)
  const currentExerciseCompletedSets = completedSetsByExerciseId[currentExercise.id] ?? []
  const isCurrentExerciseDone =
    getCompletedSetsCount(currentExerciseCompletedSets) >= getExerciseSetTarget(currentExercise)
  const sessionStartedAt = currentTraining.session.startedAt
    ? new Date(currentTraining.session.startedAt).getTime()
    : undefined
  const sessionEndedAt = currentTraining.session.endedAt
    ? new Date(currentTraining.session.endedAt).getTime()
    : undefined
  const sessionElapsedSeconds =
    (currentTraining.session.elapsedSeconds ?? 0) +
    (sessionStartedAt ? Math.max(0, Math.floor(((sessionEndedAt ?? currentTime) - sessionStartedAt) / 1000)) : 0)
  const sessionDuration = [
    Math.floor(sessionElapsedSeconds / 3600),
    Math.floor((sessionElapsedSeconds % 3600) / 60),
    sessionElapsedSeconds % 60,
  ]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')

  const finishSession = () => {
    finishTrainingSession(id)
    navigate({ to: '/' })
  }

  const goHome = () => navigate({ to: '/' })

  return (
    <main className={styles.container}>
      <HeaderPage
        eyebrow="Modo treino"
        title={currentTraining.name}
        text="Passe pelos exercícios e marque as séries concluídas."
      />

      <div className={styles.buttonsContainer}>
        <Link to="/treino/$id" params={{ id }} search={{ openExercise: undefined }} className={styles.primaryButton}>
          <EditDocumentIcon /> Editar treino
        </Link>

        <button className={styles.secondaryButton} onClick={resetSession}>
          <RestartAltIcon /> Reiniciar sessão
        </button>
      </div>

      <ProgressCard
        progress={progress}
        completedExercisesCount={completedExercisesCount}
        currentExercisesTotal={currentExercisesTotal}
      />

      <section className={styles.contentCard}>
        <HeaderPage eyebrow="Fila do treino" text="Toque para ir direto ao exercício desejado." />

        <ul className={styles.exerciseRailList}>
          {currentExercises.map((exercise, index) => (
            <ExerciseRail
              key={exercise.id}
              exercise={exercise}
              index={index}
              isActive={index === resolvedExerciseIndex}
              completedSetsByExerciseId={completedSetsByExerciseId}
              onSelect={setCurrentExerciseIndex}
            />
          ))}
        </ul>
      </section>

      <ExerciseDetails
        trainingId={id}
        exercise={currentExercise}
        reference={exerciseReference}
        exerciseIndex={resolvedExerciseIndex}
        completedSets={currentExerciseCompletedSets}
        isCompleted={isCurrentExerciseDone}
        sessionDuration={sessionDuration}
        onToggleSet={(exerciseId, setIndex) => toggleExerciseSet(id, exerciseId, setIndex)}
        onPrevious={() => setCurrentExerciseIndex((index) => Math.max(index - 1, 0))}
        onNext={() => setCurrentExerciseIndex((index) => Math.min(index + 1, currentExercisesTotal - 1))}
        onFinish={finishSession}
        onGoHome={goHome}
        isFirst={resolvedExerciseIndex === 0}
        isLast={resolvedExerciseIndex === currentExercisesTotal - 1}
        totalExercises={currentExercisesTotal}
      />
    </main>
  )
}
