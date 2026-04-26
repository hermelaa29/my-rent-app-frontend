import React, { useEffect, useState } from 'react';
import { useNotificationStore, type NotificationItem } from '../../store/notification.store';
import { useAuthStore } from '../../store/auth.store';
import { Link } from 'react-router-dom';

const Topbar: React.FC = () => {
  const { upcoming, overdue, fetchNotifications } = useNotificationStore();
  const { user } = useAuthStore();
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (user?.role === 'LESSOR') {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000); // Check every minute
      return () => clearInterval(interval);
    }
  }, [fetchNotifications, user?.role]);

  const hasOverdue = overdue.length > 0;
  const hasUpcoming = upcoming.length > 0;

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center px-8 sticky top-0 z-20">
      <div className="flex-1"></div>
      <div className="flex items-center gap-6">
        {user?.role === 'LESSOR' && (
          <div className="relative">
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-2 text-gray-400 hover:text-black transition-colors relative"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {(hasOverdue || hasUpcoming) && (
                <span className={`absolute top-2 right-2 w-2 h-2 rounded-full ${hasOverdue ? 'bg-red-500' : 'bg-blue-500'}`}></span>
              )}
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)}></div>
                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-20 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-sm">Notifications</h3>
                    <Link to="/notifications" onClick={() => setShowDropdown(false)} className="text-[10px] font-bold text-gray-500 hover:text-black uppercase tracking-wider">View All</Link>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {!hasOverdue && !hasUpcoming ? (
                      <div className="p-8 text-center text-gray-400 text-sm">You're all caught up!</div>
                    ) : (
                      <div className="divide-y divide-gray-50">
                        {overdue.slice(0, 5).map((n: NotificationItem, idx: number) => (
                          <div key={idx} className="p-4 bg-red-50/30 hover:bg-red-50 transition-colors">
                            <p className="text-xs font-bold text-red-700 uppercase mb-1">Overdue Payment</p>
                            <p className="text-sm font-bold text-gray-900">{n.tenantName}</p>
                            <p className="text-xs text-gray-500">{n.propertyName} • {n.daysLate} days late</p>
                          </div>
                        ))}
                        {upcoming.slice(0, 5).map((n: NotificationItem, idx: number) => (
                          <div key={idx} className="p-4 hover:bg-gray-50 transition-colors">
                            <p className="text-xs font-bold text-blue-700 uppercase mb-1">Upcoming Payment</p>
                            <p className="text-sm font-bold text-gray-900">{n.tenantName}</p>
                            <p className="text-xs text-gray-500">{n.propertyName} • Due {n.dueDate}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-xs font-bold text-white uppercase">
            {user?.name?.[0] || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
