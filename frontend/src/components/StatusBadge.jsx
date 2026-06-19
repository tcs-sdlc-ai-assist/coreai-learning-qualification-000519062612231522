import PropTypes from 'prop-types';
import clsx from 'clsx';

const statusVariants = {
  active: 'bg-success-light text-success',
  inactive: 'bg-neutral-100 text-neutral-600',
  archived: 'bg-neutral-200 text-neutral-500',
  pending: 'bg-warning-light text-warning',
  approved: 'bg-success-light text-success',
  rejected: 'bg-error-light text-error',
  overridden: 'bg-info-light text-info',
  high: 'bg-success-light text-success',
  medium: 'bg-warning-light text-warning',
  low: 'bg-error-light text-error',
};

/**
 * Renders a small pill badge reflecting the status of an entity.
 */
export function StatusBadge({ status, className }) {
  const normalized = (status || '').toLowerCase();
  const display =
    status && status.length > 0
      ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
      : '';

  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        statusVariants[normalized] || 'bg-neutral-100 text-neutral-600',
        className
      )}
    >
      {display}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  className: PropTypes.string,
};
