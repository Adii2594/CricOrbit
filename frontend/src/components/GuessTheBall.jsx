import { useState } from "react";

const BALLS = ["0", "1", "2", "4", "6", "W"];

export default function GuessTheBall() {
  const [game, setGame] = useState({ streak: 0, text: "Pick what the bowler gives you." });
  const play = (pick) => {
    const ball = BALLS[Math.floor(Math.random() * BALLS.length)];
    const hit = ball === pick;
    setGame({ streak: hit ? game.streak + 1 : 0, text: `It was ${ball}. ${hit ? "You read it!" : "Try the next one."}` });
  };
  return (
    <section className="card-surface mt-4 p-5">
      <h2 className="font-display text-lg font-bold">Guess the ball</h2>
      <p className="text-sm text-slate-400">A practice game. It does not use the live match or add leaderboard points.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {BALLS.map((b) => <button key={b} onClick={() => play(b)} className="btn-secondary h-12 w-12 !p-0">{b}</button>)}
      </div>
      <p aria-live="polite" className="mt-3 text-sm font-semibold">{game.text} Streak: {game.streak}</p>
    </section>
  );
}
