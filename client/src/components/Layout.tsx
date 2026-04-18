import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { ListTodo, LogOut } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { meRequest } from '../lib/api';

export function Layout() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;
    meRequest()
      .then((r) => setAuth(token, r.user))
      .catch(() => {
        clearAuth();
        navigate('/login', { replace: true });
      });
  }, [token, setAuth, clearAuth, navigate]);

  return (
    <div className="min-h-full">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/issues" className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <ListTodo className="h-5 w-5" aria-hidden />
            </span>
            <span>Issue Tracker</span>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <span className="hidden text-sm text-slate-600 sm:inline">{user.email}</span>
            ) : null}
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              onClick={() => {
                clearAuth();
                navigate('/login');
              }}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
