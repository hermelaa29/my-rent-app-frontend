import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { useNotificationStore } from '../../store/notification.store';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { overdue } = useNotificationStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const navLinkClass = (path: string) => 
    `block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive(path) ? 'bg-black text-white' : 'text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-screen sticky top-0 flex flex-col p-4">
      <div className="mb-8 px-4">
        <h1 className="text-xl font-bold tracking-tight">RentManager</h1>
      </div>

      <nav className="flex-1">
        <ul className="space-y-1">
          {user.role === 'LESSOR' && (
            <>
              <li><Link to="/dashboard" className={navLinkClass('/dashboard')}>Dashboard</Link></li>
              <li><Link to="/properties" className={navLinkClass('/properties')}>Properties</Link></li>
              <li><Link to="/tenants" className={navLinkClass('/tenants')}>Tenants</Link></li>
              <li><Link to="/contracts" className={navLinkClass('/contracts')}>Contracts</Link></li>
              <li><Link to="/payments" className={navLinkClass('/payments')}>Payments</Link></li>
              <li>
                <Link to="/notifications" className={`${navLinkClass('/notifications')} flex items-center justify-between`}>
                  <span>Notifications</span>
                  {overdue.length > 0 && (
                    <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                      {overdue.length}
                    </span>
                  )}
                </Link>
              </li>
            </>
          )}

          {user.role === 'LESSEE' && (
            <>
              <li><Link to="/dashboard" className={navLinkClass('/dashboard')}>Dashboard</Link></li>
              <li><Link to="/my-contract" className={navLinkClass('/my-contract')}>My Contract</Link></li>
              <li><Link to="/payments" className={navLinkClass('/payments')}>Payments</Link></li>
            </>
          )}
        </ul>
      </nav>

      <div className="mt-auto border-t border-gray-100 pt-4">
        <div className="px-4 mb-4">
          <p className="text-xs font-semibold text-gray-400 uppercase">Logged in as</p>
          <p className="text-sm font-bold truncate">{user.name}</p>
          <p className="text-xs text-gray-500">{user.role}</p>
        </div>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
