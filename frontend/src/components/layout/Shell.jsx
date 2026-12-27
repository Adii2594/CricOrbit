import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

const ITEMS = [
  ['/', '🏠', 'Live Match'], ['/#predictions', '🎯', 'Predictions'], ['/#leaderboard', '🏆', 'Leaderboard'],
  ['/#chat', '💬', 'Fan Chat'], ['/#ask', '✨', 'Ask the Match'],
]

export default function Shell({ children }) {
  const { user, logout } = useAuth()
  const { pathname, hash } = useLocation()
  const [light, setLight] = useState(() => document.documentElement.classList.contains('light'))
  const items = user?.role === 'admin' ? [...ITEMS, ['/admin', '🛡️', 'Admin']] : ITEMS

  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  function toggleTheme() {
    document.documentElement.classList.toggle('light', !light)
    localStorage.setItem('theme', light ? 'dark' : 'light')
    setLight(!light)
  }

  return (
    <div className="min-h-screen lg:flex">
      <aside className="shrink-0 border-b border-slate-800 bg-slate-900 p-3 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-56 lg:flex-col lg:border-r lg:border-b-0">
        <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold leading-none">
          <span className="text-4xl">🏏</span>
          <span>Krikbuzz<br /><span className="text-cyan-400">Live</span></span>
        </Link>
        <nav className="mt-3 flex gap-1 overflow-x-auto lg:mt-6 lg:flex-col">
          {items.map(([to, icon, label]) => (
            <Link key={to} to={to}
              className={`flex items-center gap-3 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold ${
                pathname + hash === to ? 'bg-linear-to-r from-blue-600 to-sky-500 text-white' : 'hover:bg-slate-800'}`}>
              <span aria-hidden="true">{icon}</span>{label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 hidden rounded-2xl border border-blue-600/50 bg-slate-950 p-4 text-center lg:block">
          <p className="text-3xl">🏆</p>
          <p className="font-bold text-amber-400">Play. Predict. Win!</p>
          <p className="mt-1 text-xs text-slate-400">Earn points and climb the leaderboard</p>
          {!user && <Link to="/signup" className="mt-3 inline-block rounded-full bg-sky-500 px-5 py-2 text-sm font-bold text-white">Join Now →</Link>}
        </div>
        <button onClick={toggleTheme} role="switch" aria-checked={!light}
          className="mt-3 rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold lg:mt-auto">
          {light ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-end gap-3 px-4 py-3 text-sm">
          {user ? (
            <>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sky-600 font-bold uppercase text-white">{user.username[0]}</span>
              <span className="font-semibold">{user.username}</span>
              <button onClick={logout} className="text-slate-400">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="font-semibold">Log in</Link>
              <Link to="/signup" className="rounded-full bg-sky-500 px-4 py-2 font-bold text-white">Sign up</Link>
            </>
          )}
        </header>
        {children}
      </div>
    </div>
  )
}
