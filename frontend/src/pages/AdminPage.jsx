import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client.js'

const card = 'mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-4'

export default function AdminPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    Promise.all([api.get('/api/admin/stats'), api.get('/api/admin/users'), api.get('/api/matches/demo/chat')])
      .then(([stats, users, chat]) => setData({ stats: stats.data, users: users.data, chat: chat.data.messages }))
      .catch(() => setError('Could not load the dashboard'))
  }, [])
  useEffect(load, [load])

  const act = (request) => request.then(load).catch(() => setError('That action failed'))
  const simulator = (action) => act(api.post('/api/admin/matches/demo/simulator', { action }))

  return (
    <main className="mx-auto max-w-3xl p-4">
      <Link to="/" className="underline">Back to match</Link>
      <h1 className="mt-2 text-2xl font-bold">Admin dashboard</h1>
      {error && <p role="alert" className="text-red-500">{error}</p>}
      {!data ? <p>Loading…</p> : (
        <>
          <section className={card}>
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(data.stats).map(([key, value]) => (
                <div key={key}><dt className="text-sm text-slate-400">{key.replaceAll('_', ' ')}</dt>
                  <dd className="text-xl font-bold">{String(value)}</dd></div>
              ))}
            </dl>
            <div className="mt-3 flex gap-2">
              <button onClick={() => simulator('start')} className="rounded-lg bg-emerald-600 px-4 py-2">Start simulator</button>
              <button onClick={() => simulator('stop')} className="rounded-lg border border-slate-700 px-4 py-2">Stop simulator</button>
            </div>
          </section>
          <section className={card}>
            <h2 className="font-bold">Recent chat</h2>
            {data.chat.map((m) => (
              <p key={m.id} className="flex justify-between gap-3 border-t border-slate-800 py-2">
                <span className="break-all"><b>{m.username}:</b> {m.text}</span>
                <button onClick={() => act(api.delete(`/api/admin/chat/${m.id}`))} className="text-red-500">Delete</button>
              </p>
            ))}
          </section>
          <section className={card}>
            <h2 className="font-bold">Users</h2>
            {data.users.map((u) => <p key={u.id}>{u.username} · {u.email} · {u.role}</p>)}
          </section>
        </>
      )}
    </main>
  )
}
