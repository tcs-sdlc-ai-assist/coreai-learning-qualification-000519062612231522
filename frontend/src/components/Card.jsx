import PropTypes from 'prop-types';
import clsx from 'clsx';

export function Card({ children, className, title, footer }) {
  return (
    <div
      className={clsx(
        'rounded-xl bg-white shadow-card hover:shadow-card-hover transition-shadow duration-200',
        className
      )}
    >
      {title && (
        <div className="px-6 py-4 border-b border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-800">{title}</h3>
        </div>
      )}
      <div className="p-6">{children}</div>
      {footer && (
        <div className="px-6 py-4 border-t border-neutral-200">{footer}</div>
      )}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  title: PropTypes.node,
  footer: PropTypes.node,
};
