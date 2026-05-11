import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { useNotificationStore } from '../../store/notification.store';

interface SidebarProps {
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { user, logout } = useAuthStore();
  const { overdue } = useNotificationStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
    if (onClose) onClose();
  };

  if (!user) return null;

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const navLinkClass = (path: string) => 
    `group flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
      isActive(path) 
        ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-lg shadow-black/5' 
        : 'text-gray-500 hover:bg-gray-100 hover:text-[var(--text-primary)]'
    }`;

  const navItems = user.role === 'LESSOR' ? [
    { label: 'Dashboard', path: '/dashboard', icon: '📊' },
    { label: 'Properties', path: '/properties', icon: '🏠' },
    { label: 'Tenants', path: '/tenants', icon: '👤' },
    { label: 'Contracts', path: '/contracts', icon: '📄' },
    { label: 'Payments', path: '/payments', icon: '💰' },
    { label: 'Notifications', path: '/notifications', icon: '🔔', badge: overdue.length },
  ] : [
    { label: 'Dashboard', path: '/dashboard', icon: '📊' },
    { label: 'My Contract', path: '/my-contract', icon: '📄' },
    { label: 'Payments', path: '/payments', icon: '💰' },
  ];

  return (
    <aside className="w-72 bg-white border-r border-gray-200 h-screen flex flex-col p-6 shadow-xl lg:shadow-none transition-colors">
      <div className="flex items-center justify-between mb-10 px-2 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--text-primary)] rounded-xl flex items-center justify-center text-[var(--bg-primary)] font-bold text-xl shadow-inner">R</div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">RentManager</h1>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-2 text-gray-400 hover:text-black transition-colors">
            ✕
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-1.5 custom-scrollbar">
        <nav className="space-y-1.5">
          {navItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path} 
              onClick={onClose}
              className={navLinkClass(item.path)}
            >
              <span className="mr-3 text-lg opacity-80 group-hover:scale-110 transition-transform">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-auto pt-6 border-t border-gray-100 flex-shrink-0">
        <div className="flex items-center gap-3 px-2 mb-6">
          <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 font-bold border border-gray-200">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[var(--text-primary)] truncate">{user.name}</p>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{user.role}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50 hover:border-red-100 transition-all duration-200"
        >
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>



  );
};

export default Sidebar;
