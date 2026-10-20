interface temporaryMessageProps {
  message: string
  setStatus: (text: string) => void
}

const messageTimeouts = new WeakMap<temporaryMessageProps['setStatus'], ReturnType<typeof setTimeout>>()

export const temporaryMessage = ({ message, setStatus }: temporaryMessageProps) => {
  const previousTimeout = messageTimeouts.get(setStatus)
  if (previousTimeout !== undefined) clearTimeout(previousTimeout)

  setStatus(message)

  const timeout = setTimeout(() => {
    if (messageTimeouts.get(setStatus) !== timeout) return

    messageTimeouts.delete(setStatus)
    setStatus('')
  }, 4000)

  messageTimeouts.set(setStatus, timeout)
}
