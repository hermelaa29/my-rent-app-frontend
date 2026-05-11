import React, { useEffect, useState } from 'react';
import { useNotificationStore, type NotificationItem } from '../../store/notification.store';
import { useAuthStore } from '../../store/auth.store';
import { Link, useLocation } from 'react-router-dom';

interface TopbarProps {
  onToggleSidebar?: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar }) => {
  const { upcoming, overdue, fetchNotifications } = useNotificationStore();
  const { user } = useAuthStore();
  const [showDropdown, setShowDropdown] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (user?.role === 'LESSOR') {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [fetchNotifications, user?.role]);

  if (!user) return null;

  const hasOverdue = overdue.length > 0;
  const hasUpcoming = upcoming.length > 0;

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Overview';
    if (path.startsWith('/properties')) return 'Property Management';
    if (path.startsWith('/tenants')) return 'Tenant Directory';
    if (path.startsWith('/contracts')) return 'Lease Agreements';
    if (path.startsWith('/payments')) return 'Financial Records';
    if (path.startsWith('/notifications')) return 'System Alerts';
    if (path.startsWith('/my-contract')) return 'My Active Lease';
    return 'RentManager';
  };

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          className="lg:hidden p-2.5 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">{getPageTitle()}</h2>
          <p className="hidden md:block text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {user?.role === 'LESSOR' && (
          <div className="relative">
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-2.5 rounded-xl text-gray-400 hover:text-[var(--text-primary)] hover:bg-gray-100 transition-all relative"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {(hasOverdue || hasUpcoming) && (
                <span className={`absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full border-2 border-white ${hasOverdue ? 'bg-red-500' : 'bg-blue-500'}`}></span>
              )}
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)}></div>
                <div className="absolute right-0 mt-3 w-80 bg-white border border-gray-200 rounded-2xl shadow-2xl z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-bold text-sm text-[var(--text-primary)]">Notifications</h3>
                    <Link to="/notifications" onClick={() => setShowDropdown(false)} className="text-[10px] font-bold text-gray-500 hover:text-[var(--text-primary)] uppercase tracking-wider">View All</Link>
                  </div>
                  <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
                    {!hasOverdue && !hasUpcoming ? (
                      <div className="p-8 text-center text-gray-400 text-sm italic">No new notifications</div>
                    ) : (
                      <>
                        {overdue.slice(0, 3).map((n: NotificationItem, idx: number) => (
                          <div key={`ov-${idx}`} className="p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0 font-bold text-xs">!</div>
                              <div>
                                <p className="text-xs font-bold text-red-600 uppercase mb-0.5">Overdue</p>
                                <p className="text-sm font-bold text-[var(--text-primary)] truncate">{n.tenantName}</p>
                                <p className="text-[11px] text-gray-500">{n.propertyName} • {n.daysLate}d late</p>
                              </div>
                            </div>
                          </div>
                        ))}
                        {upcoming.slice(0, 3).map((n: NotificationItem, idx: number) => (
                          <div key={`up-${idx}`} className="p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 font-bold text-xs">🕒</div>
                              <div>
                                <p className="text-xs font-bold text-blue-600 uppercase mb-0.5">Upcoming</p>
                                <p className="text-sm font-bold text-[var(--text-primary)] truncate">{n.tenantName}</p>
                                <p className="text-[11px] text-gray-500">{n.propertyName} • Due {n.dueDate}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        <div className="h-8 w-[1px] bg-gray-200 mx-1 hidden md:block"></div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-[var(--text-primary)] leading-none">{user.name}</p>
            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">{user.role}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[var(--text-primary)] text-[var(--bg-primary)] flex items-center justify-center font-bold border-2 border-white shadow-sm ring-1 ring-gray-100">
            {user.name.charAt(0)}
          </div>
        </div>
      </div>
    </header>

  );
};

export default Topbar;
