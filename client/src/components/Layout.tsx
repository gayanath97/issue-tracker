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

  const initial = user?.email?.charAt(0).toUpperCase() ?? '?';

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 shadow-sm shadow-slate-900/5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link
            to="/issues"
            className="group flex items-center gap-3 rounded-2xl py-1 pr-2 outline-none ring-indigo-500/0 transition focus-visible:ring-4 focus-visible:ring-indigo-500/25"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/30 transition group-hover:shadow-indigo-500/40">
              <ListTodo className="h-5 w-5" aria-hidden />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight text-slate-900">Issue Tracker</span>
              <span className="text-[11px] font-medium uppercase tracking-widest text-slate-400">Workspace</span>
            </div>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/90 py-1 pl-1 pr-3 sm:flex">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 text-xs font-bold text-indigo-800"
                  aria-hidden
                >
                  {initial}
                </span>
                <span className="max-w-[200px] truncate text-xs font-medium text-slate-600">{user.email}</span>
              </div>
            ) : null}
            <button type="button" className="btn-secondary !px-3 !py-2 text-xs sm:text-sm" onClick={() => {
              clearAuth();
              navigate('/login');
            }}>
              <LogOut className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}
