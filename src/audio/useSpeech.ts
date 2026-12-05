import { useCallback, useEffect, useState } from 'react'

function findVoice(lang: string): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null
  const wanted = lang.toLowerCase()
  const prefix = wanted.split('-')[0]
  const voices = speechSynthesis.getVoices()
  return (
    voices.find((voice) => voice.lang.toLowerCase() === wanted) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(prefix)) ??
    null
  )
}

export function useSpeech(lang: string) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(() => findVoice(lang))

  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return
    const update = () => setVoice(findVoice(lang))
    update()
    speechSynthesis.addEventListener('voiceschanged', update)
    return () => speechSynthesis.removeEventListener('voiceschanged', update)
  }, [lang])

  const speak = useCallback(
    (text: string) => {
      if (!voice) return
      speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.rate = 0.9
      speechSynthesis.speak(utterance)
    },
    [voice],
  )

  return { canSpeak: voice !== null, speak }
}
