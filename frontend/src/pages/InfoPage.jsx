const PAGES = {
  about: ["About Krikbuzz Live", [
    "Krikbuzz Live is a real-time cricket match centre with ball-by-ball updates, scorecards, over predictions, fan chat and match questions.",
    "The demo match is produced by a built-in simulator. It is not a real fixture or a feed of live cricket.",
  ]],
  contact: ["Contact", [
    "To report a problem or suggest an improvement, open an issue on the project's GitHub page: github.com/Adii2594/krikbuzz-live.",
  ]],
  privacy: ["Privacy Policy (draft)", [
    "An account stores your name, email address and a hashed password. Your predictions and chat messages are stored with your account.",
    "Your sign-in token is kept in this browser's local storage until you log out.",
    "If an AI provider is configured, chat messages, questions and match data may be sent to it for moderation, answers and commentary.",
  ]],
  terms: ["Terms and Conditions (draft)", [
    "Predictions are for fun. Points have no cash value and nothing on this site is betting or financial advice.",
    "Be respectful in fan chat. Abusive messages may be blocked or removed.",
    "Scores, win estimates and AI answers can be wrong and are provided without any guarantee.",
  ]],
};

export default function InfoPage({ page }) {
  const [title, paragraphs] = PAGES[page];
  return (
    <article className="mx-auto max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      {paragraphs.map((p) => <p key={p} className="text-sm leading-relaxed text-slate-300">{p}</p>)}
    </article>
  );
}
