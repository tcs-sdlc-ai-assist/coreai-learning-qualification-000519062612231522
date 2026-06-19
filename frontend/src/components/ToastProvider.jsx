import { createContext, useContext, useState, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';
import { Toast } from './Toast';

const ToastContext = createContext(null);

/**
 * Global toast notification provider.
 * Wraps the app and renders toasts in a fixed bottom-right container
 * with appropriate aria-live regions.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counterRef = useRef(0);

  const addToast = useCallback((message, variant = 'info') => {
    counterRef.current += 1;
    const id = `toast-${counterRef.current}-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /* Separate error toasts for assertive announcements */
  const errorToasts = toasts.filter((t) => t.variant === 'error');
  const otherToasts = toasts.filter((t) => t.variant !== 'error');

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}

      {/* Toast container — fixed bottom-right */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm">
        {/* Assertive region for errors */}
        {errorToasts.length > 0 && (
          <div aria-live="assertive" aria-atomic="false" className="flex flex-col gap-2">
            {errorToasts.map((toast) => (
              <Toast
                key={toast.id}
                id={toast.id}
                message={toast.message}
                variant={toast.variant}
                onDismiss={removeToast}
              />
            ))}
          </div>
        )}

        {/* Polite region for non-error toasts */}
        {otherToasts.length > 0 && (
          <div aria-live="polite" aria-atomic="false" className="flex flex-col gap-2">
            {otherToasts.map((toast) => (
              <Toast
                key={toast.id}
                id={toast.id}
                message={toast.message}
                variant={toast.variant}
                onDismiss={removeToast}
              />
            ))}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Hook to access the toast system.
 * @returns {{ addToast: (message: string, variant?: string) => string, removeToast: (id: string) => void }}
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
