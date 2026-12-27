import { useCallback, useEffect, useRef, useState } from 'react'
import { createMatchSocket } from '../services/matchSocket.js'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

export default function useMatchSocket(matchId) {
  const [status, setStatus] = useState('Disconnected')
  const [balls, setBalls] = useState([])
  const [chats, setChats] = useState([])
  const [readyCount, setReadyCount] = useState(0)
  const client = useRef(null)

  useEffect(() => {
    setBalls([])
    client.current = createMatchSocket({
      baseUrl: WS_URL,
      matchId,
      onStatus: setStatus,
      onCommentary: ({ seq, text }) =>
        setBalls((old) => old.map((b) => (b.seq === seq ? { ...b, data: { ...b.data, commentary: text } } : b))),
      onReady: () => setReadyCount((n) => n + 1),
      onChat: (chat) => setChats((old) => [...old, chat].slice(-100)),
      onBall: (message) => setBalls((old) => [...old, message].slice(-50)),
    })
    client.current.connect()
    return () => client.current.disconnect()
  }, [matchId])

  const connect = useCallback(() => client.current?.connect(), [])
  const disconnect = useCallback(() => client.current?.disconnect(), [])

  return { status, chats, readyCount, balls, lastSeq: balls.at(-1)?.seq ?? null, connect, disconnect }
}
