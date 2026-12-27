import { useState } from 'react'
import api from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'

export default function AskPanel() {
  const { user } = useAuth()
  const [question, setQuestion] = useState('')
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    try {
      const { data } = await api.post('/api/matches/demo/ask', { question }, { timeout: 15000 })
      setReply(data.answer)
    } catch (err) {
      setReply(err.response?.data?.error?.message || 'Could not get an answer')
    }
    setBusy(false)
  }

  return (
    <section className="card overflow-x-auto">
      <h2 className="text-xl font-bold">Ask the Match</h2>
      {user ? (
        <form onSubmit={submit} className="mt-2 flex gap-2">
          <input value={question} onChange={(e) => setQuestion(e.target.value)} required maxLength={300}
            aria-label="Your question" placeholder="Who is bowling?"
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 p-3" />
          <button disabled={busy} className="rounded-lg bg-emerald-600 px-4 font-semibold disabled:opacity-50">
            {busy ? '…' : 'Ask'}
          </button>
        </form>
      ) : <p className="text-slate-400">Log in to ask a question.</p>}
      {reply && <p role="status" className="mt-3">{reply}</p>}
    </section>
  )
}
