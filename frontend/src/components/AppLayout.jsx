import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Radio,
  Search,
  Shield,
  Sparkles,
  Target,
  Trophy,
  User as UserIcon,
  X,
} from "lucide-react";
import { matchApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/format";
import BrandLogo from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";
import TeamBadge from "./TeamBadge";
import Footer from "./Footer";

export default function AppLayout({ children }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [allMatches, setAllMatches] = useState([]);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Extract current matchId if viewing a match centre so sidebar shortcuts stay on that match
  const matchRouteMatch = location.pathname.match(/^\/matches\/([^/?#]+)/);
  const activeMatchId = matchRouteMatch ? matchRouteMatch[1] : "demo";
  const activeSection = searchParams.get("section");

  // Load match list for search & live notifications
  useEffect(() => {
    let active = true;
    matchApi
      .list()
      .then((data) => {
        if (active && Array.isArray(data)) setAllMatches(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  // Close popovers on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const liveMatches = useMemo(
    () => allMatches.filter((m) => m.status === "live"),
    [allMatches]
  );

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allMatches.slice(0, 5);
    return allMatches
      .filter((m) =>
        [m.title, m.team_a, m.team_b, m.team_a_short, m.team_b_short, m.venue, m.series_name]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [allMatches, searchQuery]);

  const navItems = [
    {
      label: "Home",
      to: "/",
      icon: Home,
      isActive: location.pathname === "/",
    },
    {
      label: "Live Matches",
      to: `/matches/${activeMatchId}`,
      icon: Radio,
      liveDot: true,
      isActive: Boolean(matchRouteMatch) && !activeSection,
    },
    {
      label: "Predictions",
      to: `/matches/${activeMatchId}?section=predictions`,
      icon: Target,
      isActive: Boolean(matchRouteMatch) && activeSection === "predictions",
    },
    {
      label: "Leaderboard",
      to: "/leaderboard",
      icon: Trophy,
      isActive: location.pathname === "/leaderboard",
    },
    {
      label: "Fan Chat",
      to: `/matches/${activeMatchId}?section=chat`,
      icon: MessageSquare,
      isActive: Boolean(matchRouteMatch) && activeSection === "chat",
    },
    {
      label: "Ask the Match",
      to: `/matches/${activeMatchId}?section=ask`,
      icon: Sparkles,
      isActive: Boolean(matchRouteMatch) && activeSection === "ask",
    },
    {
      label: "Profile",
      to: "/profile",
      icon: UserIcon,
      isActive: location.pathname === "/profile",
    },
  ];

  if (isAdmin) {
    navItems.push({
      label: "Admin",
      to: "/admin",
      icon: Shield,
      isActive: location.pathname === "/admin",
    });
  }

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate("/");
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full relative overflow-hidden">
      {/* Subtle geometric stadium wave decoration at bottom */}
      <svg
        viewBox="0 0 260 120"
        className="pointer-events-none select-none absolute bottom-0 inset-x-0 w-full h-28 opacity-[0.07] dark:opacity-[0.14] text-brand"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M-10 120 Q65 40 130 82 T270 50 L270 120 Z"
          fill="currentColor"
          opacity="0.45"
        />
        <path
          d="M-10 120 Q75 68 150 92 T270 72 L270 120 Z"
          fill="currentColor"
          opacity="0.5"
        />
        <path
          d="M25 120V60M235 120V56M130 120V84"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="25" cy="56" r="3" fill="currentColor" />
        <circle cx="235" cy="52" r="3" fill="currentColor" />
      </svg>

      {/* Logo Header */}
      <div className="px-5 h-16 flex items-center justify-between shrink-0">
        <Link to="/" onClick={() => setMobileOpen(false)} aria-label="Krikbuzz Live Home">
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 px-3.5 py-3 space-y-1 overflow-y-auto relative z-10"
        aria-label="Main navigation"
      >
        <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-subtle">
          Match Centre
        </p>
        {navItems.map(({ label, to, icon: Icon, isActive, liveDot }) => (
          <NavLink
            key={label}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold transition-all duration-150 ${
              isActive
                ? "bg-brand text-brand-ink shadow-glow"
                : "text-ink-secondary hover:bg-elevated hover:text-ink"
            }`}
          >
            <Icon
              className={`h-[18px] w-[18px] shrink-0 ${
                isActive ? "text-brand-ink" : "text-ink-muted group-hover:text-brand-text"
              }`}
            />
            <span className="truncate flex-1">{label}</span>
            {liveDot && (
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  isActive ? "bg-brand-ink animate-pulse" : "bg-rose-500 animate-pulse-live"
                }`}
              />
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Promo + Theme Switcher */}
      <div className="p-3.5 space-y-3 relative z-10 shrink-0">
        <div className="sidebar-promo rounded-2xl border border-brand/25 p-4 text-center space-y-2.5 shadow-card">
          <div className="mx-auto h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
            <Trophy className="h-5 w-5 text-amber-500 dark:text-amber-400" />
          </div>
          <div>
            <p className="font-display font-bold text-sm text-ink">
              Play. Predict. Win!
            </p>
            <p className="text-[11px] text-ink-muted leading-snug mt-0.5">
              Call every over &amp; climb the live leaderboard.
            </p>
          </div>
          <Link
            to={user ? `/matches/${activeMatchId}?section=predictions` : "/signup"}
            onClick={() => setMobileOpen(false)}
            className="btn-primary w-full !py-2 !text-xs"
          >
            {user ? "Predict Now →" : "Join Now →"}
          </Link>
        </div>

        <ThemeToggle variant="switch" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-rail border-r border-line z-30 transition-colors duration-200">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-rail border-r border-line shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-20 h-16 border-b border-line bg-rail/85 backdrop-blur-xl transition-colors duration-200">
          <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
            {/* Left: Mobile toggle + Search */}
            <div className="flex items-center gap-3 flex-1 min-w-0 max-w-md">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden h-9 w-9 rounded-xl border border-line bg-elevated flex items-center justify-center text-ink-secondary hover:text-ink shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div ref={searchRef} className="relative flex-1 min-w-0">
                <Search className="h-4 w-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search matches, teams, venues…"
                  aria-label="Search matches"
                  className="w-full rounded-full border border-line bg-inset pl-10 pr-4 py-2 text-sm text-ink placeholder-ink-subtle focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/25 transition"
                />

                {searchOpen && (
                  <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-line bg-surface shadow-elevated overflow-hidden z-40">
                    <div className="px-3.5 py-2 border-b border-line text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                      {searchQuery.trim() ? "Search Results" : "Quick Jump"}
                    </div>
                    {filteredMatches.length === 0 ? (
                      <p className="px-4 py-4 text-xs text-ink-muted text-center">
                        No matches found for &ldquo;{searchQuery}&rdquo;
                      </p>
                    ) : (
                      <div className="divide-y divide-line/60 max-h-72 overflow-y-auto">
                        {filteredMatches.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery("");
                              navigate(`/matches/${m.id}`);
                            }}
                            className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-elevated transition"
                          >
                            <div className="flex -space-x-2 shrink-0">
                              <TeamBadge shortCode={m.team_a_short} size="sm" ring />
                              <TeamBadge shortCode={m.team_b_short} size="sm" ring />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-ink truncate">
                                {m.title}
                              </p>
                              <p className="text-[10px] text-ink-muted truncate">
                                {m.format} • {m.venue || "Stadium TBD"}
                              </p>
                            </div>
                            {m.status === "live" && (
                              <span className="shrink-0 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-500">
                                Live
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Theme Icon + Notifications + User */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <ThemeToggle variant="icon" />

              {/* Notifications Popover */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative h-9 w-9 rounded-xl border border-line bg-elevated text-ink-secondary hover:border-brand/50 hover:text-ink flex items-center justify-center transition"
                  aria-label="Live match notifications"
                >
                  <Bell className="h-4 w-4" />
                  {liveMatches.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                      {liveMatches.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-surface shadow-elevated overflow-hidden z-40">
                    <div className="px-4 py-2.5 border-b border-line flex items-center justify-between">
                      <span className="text-xs font-bold text-ink">Live Alerts</span>
                      <span className="text-[10px] font-semibold text-brand-text">
                        {liveMatches.length} live
                      </span>
                    </div>
                    {liveMatches.length === 0 ? (
                      <p className="p-4 text-xs text-ink-muted text-center">
                        No live matches currently streaming.
                      </p>
                    ) : (
                      <div className="divide-y divide-line/60">
                        {liveMatches.slice(0, 4).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              navigate(`/matches/${m.id}`);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-elevated transition flex items-start gap-2.5"
                          >
                            <span className="mt-1.5 h-2 w-2 rounded-full bg-rose-500 animate-pulse-live shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-ink truncate">
                                {m.title}
                              </p>
                              <p className="text-[11px] text-ink-muted mt-0.5">
                                Ball-by-ball updates active now
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Auth Area */}
              {user ? (
                <div ref={profileRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileOpen((o) => !o)}
                    className="flex items-center gap-2 rounded-full border border-line bg-elevated pl-1 pr-2.5 py-1 hover:border-brand/50 transition"
                    aria-label="User menu"
                  >
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      {getInitials(user.name)}
                    </div>
                    <span className="hidden sm:inline text-xs font-semibold text-ink max-w-[110px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-ink-muted hidden sm:inline" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-line bg-surface shadow-elevated overflow-hidden z-40 py-1.5">
                      <div className="px-3.5 py-2 border-b border-line mb-1">
                        <p className="text-xs font-bold text-ink truncate">{user.name}</p>
                        <p className="text-[11px] text-ink-muted truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-ink-secondary hover:bg-elevated hover:text-ink"
                      >
                        <UserIcon className="h-3.5 w-3.5" />
                        Profile &amp; Stats
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-amber-600 dark:text-amber-300 hover:bg-elevated"
                        >
                          <Shield className="h-3.5 w-3.5" />
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-elevated"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="btn-secondary !py-1.5 !px-3 !text-xs hidden sm:inline-flex"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Log in
                  </Link>
                  <Link to="/signup" className="btn-primary !py-1.5 !px-3.5 !text-xs">
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-7">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}
