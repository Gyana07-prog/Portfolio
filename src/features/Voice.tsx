import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react'

type Recognition = {
  lang: string
  start: () => void
  abort: () => void
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}
type VoiceWindow = Window & {
  SpeechRecognition?: new () => Recognition
  webkitSpeechRecognition?: new () => Recognition
}
const speechWindow = window as VoiceWindow
const Recognizer = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition

export function Voice({
  submit,
  answer,
  busy,
}: {
  submit: (question: string) => void
  answer?: { text: string }
  busy: boolean
}) {
  const active = useRef<Recognition | null>(null)
  const [listening, setListening] = useState(false)
  const [speak, setSpeak] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!speak || !answer || !window.speechSynthesis) return
    const utterance = new SpeechSynthesisUtterance(answer.text)
    utterance.lang = 'en-IN'
    window.speechSynthesis.speak(utterance)
    return () => window.speechSynthesis.cancel()
  }, [speak, answer])

  useEffect(
    () => () => {
      const session = active.current
      if (session) {
        session.onresult = null
        session.onerror = null
        session.onend = null
        session.abort()
      }
    },
    [],
  )
  function listen() {
    if (active.current) {
      active.current.abort()
      return
    }
    if (!Recognizer) return
    window.speechSynthesis?.cancel()
    setError('')
    const recognition = new Recognizer()
    recognition.lang = 'en-IN'
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript
      if (transcript) submit(transcript.slice(0, 500))
    }
    recognition.onend = () => {
      active.current = null
      setListening(false)
    }
    recognition.onerror = (event) => {
      if (event.error !== 'aborted')
        setError(
          event.error === 'not-allowed'
            ? 'Microphone access is blocked. Allow it in your browser or type a question.'
            : 'Voice input was unavailable. Please try again or type your question.',
        )
    }
    try {
      recognition.start()
      active.current = recognition
      setListening(true)
    } catch {
      setError('Could not start the microphone. Type your question below.')
    }
  }
  return (
    <div className="voice-tools">
      {Recognizer && (
        <button type="button" aria-pressed={listening} disabled={busy} onClick={listen}>
          {listening ? <MicOff size={16} /> : <Mic size={16} />}
          {listening ? 'Stop listening' : 'Ask by voice'}
        </button>
      )}
      {window.speechSynthesis && (
        <button type="button" aria-pressed={speak} onClick={() => setSpeak(!speak)}>
          {speak ? <Volume2 size={16} /> : <VolumeX size={16} />} Read replies aloud
        </button>
      )}
      <span role="status">
        {error || (listening ? 'Listening…' : busy ? 'Searching portfolio…' : '')}
      </span>
    </div>
  )
}
