import { Briefcase, LayoutDashboard, Sparkles, LogOut } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { authService } from "../services/auth.service";

const MainLayout = () => {
  const navigate = useNavigate();
  const user = authService.getUser();
  const isAdmin = user?.role === "ADMIN";

  const handleLogout = (): void => {
    authService.logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="w-72 bg-slate-900 text-white flex flex-col fixed top-0 left-0 h-screen z-20">
        <div className="h-20 px-6 flex items-center border-b border-slate-800">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Plataforma</p>
            <h1 className="text-lg font-bold">HR Tech</h1>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive
                ? "flex items-center gap-3 rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white"
                : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
            }
          >
            <LayoutDashboard size={18} />
            <span>Panel Principal</span>
          </NavLink>

          {isAdmin ? (
            <NavLink
              to="/catalogs"
              className={({ isActive }) =>
                isActive
                  ? "flex items-center gap-3 rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white"
                  : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
              }
            >
              <Briefcase size={18} />
              <span>Gestión de Áreas</span>
            </NavLink>
          ) : null}

          <NavLink
            to="/ai-insights"
            className={({ isActive }) =>
              isActive
                ? "flex items-center gap-3 rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white"
                : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
            }
          >
            <Sparkles size={18} />
            <span>Análisis de Equidad</span>
          </NavLink>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-red-600/20 px-4 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-600/30 hover:text-red-200 transition"
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 ml-72">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;