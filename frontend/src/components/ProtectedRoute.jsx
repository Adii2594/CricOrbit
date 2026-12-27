import { Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="h-9 w-9 rounded-full border-2 border-brand border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto my-16 card-surface p-8 text-center space-y-3">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center">
          <ShieldAlert className="h-6 w-6 text-rose-500" />
        </div>
        <h2 className="text-xl font-display font-bold text-ink">
          Admin Access Required
        </h2>
        <p className="text-sm text-ink-muted">
          Your account (<span className="font-semibold text-ink">{user.role}</span>) does not have
          permission to access the administrator control centre.
        </p>
      </div>
    );
  }

  return children;
}
