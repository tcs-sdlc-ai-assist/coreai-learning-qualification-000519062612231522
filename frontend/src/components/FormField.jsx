import PropTypes from 'prop-types';
import clsx from 'clsx';

const inputClasses =
  'w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm text-neutral-900 bg-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-150 disabled:bg-neutral-100 disabled:cursor-not-allowed';

const errorInputClasses =
  'border-error focus:ring-error focus:border-error';

export function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  options,
  rows = 3,
  className,
  ...rest
}) {
  const hasError = Boolean(error);
  const errorId = `${name}-error`;

  const sharedProps = {
    id: name,
    name,
    value,
    onChange,
    placeholder,
    'aria-invalid': hasError || undefined,
    'aria-describedby': hasError ? errorId : undefined,
    'aria-required': required || undefined,
    className: clsx(inputClasses, hasError && errorInputClasses),
    ...rest,
  };

  const renderControl = () => {
    if (type === 'select') {
      return (
        <select {...sharedProps}>
          <option value="">{placeholder || 'Select...'}</option>
          {options &&
            options.map((opt) => {
              const optValue = typeof opt === 'object' ? opt.value : opt;
              const optLabel = typeof opt === 'object' ? opt.label : opt;
              return (
                <option key={optValue} value={optValue}>
                  {optLabel}
                </option>
              );
            })}
        </select>
      );
    }

    if (type === 'textarea') {
      return <textarea {...sharedProps} rows={rows} />;
    }

    return <input {...sharedProps} type={type} />;
  };

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={name}
          className="text-sm font-medium text-neutral-700"
        >
          {label}
          {required && (
            <span className="text-error ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {renderControl()}
      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  type: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  error: PropTypes.string,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  options: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.shape({
        value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
          .isRequired,
        label: PropTypes.string.isRequired,
      }),
    ])
  ),
  rows: PropTypes.number,
  className: PropTypes.string,
};
