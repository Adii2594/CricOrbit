import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'

const URL = '/api/matches/demo/chat'

// Keyed by id, so the same message can never appear twice.
function merge(old, incoming) {
  const byId = new Map([...old, ...incoming].map((m) => [m.id, m]))
  return [...byId.values()].sort((a, b) => a.id - b.id)
}

export default function FanChat({ live, reload }) {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const list = useRef(null)

  const load = useCallback(() => {
    api.get(URL)
      .then((res) => { setMessages((old) => merge(old, res.data.messages)); setError('') })
      .catch(() => setError('Could not load the chat'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load, reload]) // reload after every reconnect
  useEffect(() => setMessages((old) => merge(old, live)), [live])
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight
  }, [messages])

  async function send(event) {
    event.preventDefault()
    if (!text.trim()) return
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post(URL, { text })
      setMessages((old) => merge(old, [data]))
      setText('')
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not send your message')
    }
    setBusy(false)
  }

  return (
    <section className="card overflow-x-auto">
      <h2 className="text-xl font-bold">Fan Chat</h2>
      <ul ref={list} aria-live="polite" className="mt-2 h-64 space-y-2 overflow-y-auto">
        {loading && <li className="text-slate-400">Loading messages…</li>}
        {!loading && messages.length === 0 && <li className="text-slate-400">No messages yet. Say hello!</li>}
        {messages.map((m) => (
          <li key={m.id} className="break-words">
            <strong className="text-emerald-400">{m.username}</strong>{' '}
            <time className="text-xs text-slate-500">
              {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </time>
            <div>{m.text}</div>
          </li>
        ))}
      </ul>
      {user?.role === 'fan' ? (
        <form onSubmit={send} className="mt-3 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={200}
            aria-label="Chat message" placeholder="Type a message"
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 p-3" />
          <button disabled={busy || !text.trim()} className="rounded-lg bg-emerald-600 px-4 font-semibold disabled:opacity-50">
            {busy ? 'Sending…' : 'Send'}
          </button>
        </form>
      ) : (
        <p className="mt-3 text-slate-400">
          {user ? 'Only fan accounts can send messages.' : <Link to="/login" className="underline">Log in to chat</Link>}
        </p>
      )}
      {error && <p role="alert" className="mt-2 text-red-400">{error}</p>}
    </section>
  )
}
