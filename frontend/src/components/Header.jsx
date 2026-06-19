import { useState, useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../hooks/useAuth';
import { getUnreadAlerts, markAlertRead } from '../services/api';

/**
 * App header — fixed top bar with hamburger toggle, branding,
 * notification bell with unread badge, and user menu.
 */
export function Header({ onToggleSidebar }) {
  const { user, logout } = useAuth();

  /* ── Notifications ─────────────────────────────────────────────── */
  const [alerts, setAlerts] = useState([]);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const alertsRef = useRef(null);

  const fetchAlerts = useCallback(async () => {
    try {
      const data = await getUnreadAlerts();
      setAlerts(Array.isArray(data) ? data : []);
    } catch (_e) {
      /* silently ignore polling errors */
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    const id = setInterval(fetchAlerts, 30_000);
    return () => clearInterval(id);
  }, [fetchAlerts]);

  const handleMarkRead = async (alertId) => {
    try {
      await markAlertRead(alertId);
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    } catch (_e) {
      /* ignore */
    }
  };

  /* ── User menu ─────────────────────────────────────────────────── */
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  /* Close dropdowns on outside click */
  useEffect(() => {
    function handleClickOutside(e) {
      if (alertsRef.current && !alertsRef.current.contains(e.target)) {
        setAlertsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 w-full h-16 bg-white border-b shadow-sm z-30 flex items-center justify-between px-4">
      {/* ── Left section ──────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        {/* Hamburger — visible below lg */}
        <button
          type="button"
          className="lg:hidden p-2 rounded-md text-neutral-600 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <span className="text-primary-600 font-bold text-xl select-none">Core.AI</span>
      </div>

      {/* ── Right section ─────────────────────────────────────────── */}
      <div className="flex items-center gap-4">
        {/* Notification bell */}
        <div className="relative" ref={alertsRef}>
          <button
            type="button"
            className="relative p-2 rounded-md text-neutral-600 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
            onClick={() => setAlertsOpen((prev) => !prev)}
            aria-label={`Notifications${alerts.length > 0 ? `, ${alerts.length} unread` : ''}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>

            {alerts.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center h-5 w-5 rounded-full bg-error text-white text-xs font-semibold">
                {alerts.length > 99 ? '99+' : alerts.length}
              </span>
            )}
          </button>

          {/* Alerts dropdown */}
          {alertsOpen && (
            <div
              className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-card-hover border border-neutral-200 z-50 max-h-80 overflow-y-auto"
              role="menu"
            >
              <div className="px-4 py-3 border-b border-neutral-200">
                <h3 className="text-sm font-semibold text-neutral-800">Notifications</h3>
              </div>

              {alerts.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-neutral-500">
                  No unread notifications
                </div>
              ) : (
                <ul>
                  {alerts.map((alert) => (
                    <li
                      key={alert.id}
                      className="px-4 py-3 hover:bg-neutral-50 border-b border-neutral-100 last:border-b-0 flex items-start justify-between gap-2"
                    >
                      <span className="text-sm text-neutral-700">{alert.message || 'Alert'}</span>
                      <button
                        type="button"
                        className="shrink-0 text-xs text-primary-600 hover:text-primary-800 font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 rounded transition-colors"
                        onClick={() => handleMarkRead(alert.id)}
                      >
                        Mark read
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            className="flex items-center gap-2 p-2 rounded-md text-neutral-600 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
            onClick={() => setUserMenuOpen((prev) => !prev)}
            aria-label="User menu"
            aria-haspopup="true"
            aria-expanded={userMenuOpen}
          >
            {/* Avatar placeholder */}
            <span className="flex items-center justify-center h-8 w-8 rounded-full bg-primary-100 text-primary-700 text-sm font-semibold">
              {user?.email ? user.email.charAt(0).toUpperCase() : 'U'}
            </span>
            <span className="hidden sm:block text-sm font-medium text-neutral-700">
              {user?.role || 'User'}
            </span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {userMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-card-hover border border-neutral-200 z-50"
              role="menu"
            >
              <div className="px-4 py-3 border-b border-neutral-200">
                <p className="text-sm font-medium text-neutral-800">{user?.email || 'Unknown'}</p>
                <p className="text-xs text-neutral-500 capitalize">{user?.role || 'user'}</p>
              </div>
              <button
                type="button"
                className="w-full text-left px-4 py-3 text-sm text-error hover:bg-error-light rounded-b-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                role="menuitem"
                onClick={() => {
                  setUserMenuOpen(false);
                  logout();
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

Header.propTypes = {
  onToggleSidebar: PropTypes.func.isRequired,
};

export default Header;
