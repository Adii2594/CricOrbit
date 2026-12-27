import { Route, Routes } from "react-router-dom";
import Sidebar, { TopBar } from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import MatchCentrePage from "./pages/MatchCentrePage";
import LeaderboardPage from "./pages/LeaderboardPage";
import ProfilePage from "./pages/ProfilePage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import LiveMatchesPage from "./pages/LiveMatchesPage";
import { AskPage, ChatPage, PredictionsPage } from "./pages/FeaturePages";
import InfoPage from "./pages/InfoPage";
import LiveMiniPlayer from "./components/LiveMiniPlayer";
import GuessTheBall from "./components/GuessTheBall";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#eaf7fe]">
      <Sidebar />
      <div className="flex-1 min-w-0">
      <TopBar />
      <main className="flex-1 w-full px-4 pb-6">
        <Routes>
          <Route path="/" element={<><HomePage /><GuessTheBall /></>} />
          <Route path="/live" element={<LiveMatchesPage />} />
          <Route path="/predictions" element={<PredictionsPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/ask" element={<AskPage />} />
          {["about", "contact", "privacy", "terms"].map((p) => (
            <Route key={p} path={`/${p}`} element={<InfoPage page={p} />} />
          ))}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/matches/:matchId" element={<MatchCentrePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
      <LiveMiniPlayer />
      </div>
    </div>
  );
}
