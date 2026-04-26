import React, { useEffect } from 'react';
import { useNotificationStore } from '../store/notification.store';
import { Link } from 'react-router-dom';

const NotificationsPage: React.FC = () => {
  const { upcoming, overdue, loading, fetchNotifications } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  if (loading && upcoming.length === 0 && overdue.length === 0) return (
    <div className="h-64 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
    </div>
  );

  return (
    <div className="space-y-12 max-w-4xl p-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
        <p className="text-gray-600">Action items and alerts for your properties.</p>
      </div>

      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          <h3 className="font-bold text-gray-900">Overdue Payments</h3>
        </div>
        {overdue.length === 0 ? (
          <p className="text-sm text-gray-500 italic">No overdue payments. Great job!</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {overdue.map((n, idx) => (
              <div key={idx} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-900 text-lg">{n.tenantName}</p>
                  <p className="text-sm text-gray-500">{n.propertyName} • <span className="text-red-600 font-bold">{n.daysLate} days overdue</span></p>
                  <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Amount Due: ${n.amountDue?.toLocaleString()}</p>
                </div>
                <Link to={`/payments`} className="px-4 py-2 bg-black text-white rounded-lg text-xs font-bold hover:bg-gray-800 transition-colors">
                  Review Payment
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          <h3 className="font-bold text-gray-900">Upcoming Payments (Next 7 Days)</h3>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-gray-500 italic">No upcoming payments in the next 7 days.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {upcoming.map((n, idx) => (
              <div key={idx} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-900 text-lg">{n.tenantName}</p>
                  <p className="text-sm text-gray-500">{n.propertyName} • Due on <span className="font-bold">{n.dueDate}</span></p>
                </div>
                <Link to={`/payments`} className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-bold hover:bg-gray-50 transition-colors">
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default NotificationsPage;
