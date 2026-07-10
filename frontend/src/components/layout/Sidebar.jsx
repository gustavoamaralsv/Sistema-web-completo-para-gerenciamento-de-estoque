import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tag,
  Truck,
  ArrowLeftRight,
  Warehouse,
  X,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/itens', icon: Package, label: 'Itens' },
  { to: '/categorias', icon: Tag, label: 'Categorias' },
  { to: '/fornecedores', icon: Truck, label: 'Fornecedores' },
  { to: '/movimentacoes', icon: ArrowLeftRight, label: 'Movimentações' },
];

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-58 z-30 flex flex-col
          bg-navy-950
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
        style={{ width: '230px' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 pt-6 pb-5">
          <div className="flex items-center gap-2.5">
            <div
              className="flex items-center justify-center rounded-lg bg-brand-500"
              style={{ width: 34, height: 34 }}
            >
              <Warehouse size={18} className="text-white" strokeWidth={2} />
            </div>
            <div>
              <p className="text-white font-bold text-[15px] leading-none tracking-tight">
                Almoxarife
              </p>
              <p className="text-navy-400 text-[10px] mt-0.5 leading-none tracking-wider uppercase">
                Estoque
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-navy-400 hover:text-white transition-colors p-1"
          >
            <X size={18} />
          </button>
        </div>

        {/* Divider */}
        <div className="mx-5 border-t border-white/[0.06] mb-3" />

        {/* Nav label */}
        <p className="px-5 mb-1 text-[10px] font-semibold tracking-widest uppercase text-navy-500 select-none">
          Menu
        </p>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                ${isActive
                  ? 'bg-white/[0.08] text-white'
                  : 'text-navy-300 hover:bg-white/[0.05] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-brand-400 rounded-full" />
                  )}
                  <Icon
                    size={17}
                    strokeWidth={isActive ? 2.2 : 1.8}
                    className={isActive ? 'text-brand-400' : 'text-navy-400 group-hover:text-navy-200'}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

      </aside>
    </>
  );
}
