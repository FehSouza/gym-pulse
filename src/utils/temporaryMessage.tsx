interface temporaryMessageProps {
  message: string
  setStatus: (text: string) => void
}

export const temporaryMessage = ({ message, setStatus }: temporaryMessageProps) => {
  setStatus(message)
  setTimeout(() => setStatus(''), 4000)
}
