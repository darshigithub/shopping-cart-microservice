import React, { useEffect, useRef, useState } from 'react';
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCheck,
  IconCheckCircle,
  IconClose,
  IconEye,
  IconEyeOff,
  IconPackage,
  IconTruck,
} from './Icons';

/**
 * Standard Accessible Button
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  icon: Icon,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`btn btn-${variant} btn-${size} ${loading ? 'is-loading' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="btn-spinner" aria-hidden="true" />
      ) : Icon ? (
        <Icon className="btn-icon" size={size === 'sm' ? 14 : 16} />
      ) : null}
      <span className="btn-label">{children}</span>
    </button>
  );
}

/**
 * Standard Form Field wrapper
 */
export function FormField({
  label,
  id,
  name,
  error,
  hint,
  required = false,
  className = '',
  children,
  ...inputProps
}) {
  const fieldId = id || name;
  return (
    <div className={`form-field ${error ? 'has-error' : ''} ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="form-label">
          <span>{label}</span>
          {required && <span className="required-indicator" aria-hidden="true">*</span>}
        </label>
      )}
      {children ? (
        children
      ) : (
        <input
          id={fieldId}
          name={name}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className="form-input"
          {...inputProps}
        />
      )}
      {hint && !error && <span id={`${fieldId}-hint`} className="form-hint">{hint}</span>}
      {error && <span id={`${fieldId}-error`} className="form-error" role="alert">{error}</span>}
    </div>
  );
}

/**
 * Password Field with show/hide toggle
 */
export function PasswordField({
  label = 'Password',
  id = 'password',
  name = 'password',
  value,
  onChange,
  error,
  hint,
  required = false,
  placeholder = '••••••••',
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField label={label} id={id} name={name} error={error} hint={hint} required={required}>
      <div className="password-input-wrapper">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className="form-input password-input"
          {...props}
        />
        <button
          type="button"
          className="password-toggle-btn"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <IconEyeOff size={16} /> : <IconEye size={16} />}
        </button>
      </div>
    </FormField>
  );
}

/**
 * Styled Select
 */
export function Select({ label, id, name, value, onChange, options = [], required, className = '' }) {
  const selectId = id || name;
  return (
    <div className={`form-field ${className}`}>
      {label && (
        <label htmlFor={selectId} className="form-label">
          <span>{label}</span>
          {required && <span className="required-indicator" aria-hidden="true">*</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="form-select"
      >
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const text = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {text}
            </option>
          );
        })}
      </select>
    </div>
  );
}

/**
 * Card surface wrapper
 */
export function Card({ children, className = '', ...props }) {
  return (
    <div className={`card ${className}`} {...props}>
      {children}
    </div>
  );
}

/**
 * Page Header with optional eyebrow, actions, and breadcrumbs
 */
export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
  breadcrumbs,
  className = '',
}) {
  return (
    <div className={`page-heading ${className}`}>
      {breadcrumbs && <nav className="breadcrumbs" aria-label="Breadcrumb">{breadcrumbs}</nav>}
      <div className="page-heading-content">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="page-heading-actions">{actions}</div>}
      </div>
    </div>
  );
}

/**
 * Inventory Stock Badge
 */
export function StockBadge({ quantity, showCount = true }) {
  const num = typeof quantity === 'number' ? quantity : Number(quantity || 0);
  let level = 'healthy';
  let label = `${num} in stock`;

  if (num <= 0) {
    level = 'out';
    label = 'Out of stock';
  } else if (num < 5) {
    level = 'low';
    label = showCount ? `Low stock (${num} left)` : 'Low stock';
  }

  return (
    <span className={`stock-badge stock-${level}`} title={`${num} units available`}>
      <span className="stock-dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

/**
 * Order Status Badge
 */
export function StatusBadge({ status }) {
  const s = (status || '').toUpperCase();
  let icon = null;
  let label = s.replace(/_/g, ' ');

  if (s === 'PLACED' || s === 'CONFIRMED') {
    icon = <IconPackage size={12} />;
    label = s === 'CONFIRMED' ? 'Confirmed' : 'Placed';
  } else if (s === 'SHIPPED') {
    icon = <IconTruck size={12} />;
    label = 'Shipped';
  } else if (s === 'DELIVERED') {
    icon = <IconCheckCircle size={12} />;
    label = 'Delivered';
  } else if (s === 'CANCELLED') {
    icon = <IconClose size={12} />;
    label = 'Cancelled';
  }

  return (
    <span className={`status-badge status-${s.toLowerCase()}`}>
      {icon}
      <span>{label}</span>
    </span>
  );
}

/**
 * Toast Notice Alert
 */
export function Toast({ notice, onDismiss }) {
  if (!notice) return null;

  const type = notice.type || 'success';
  let icon = <IconCheck size={16} />;
  if (type === 'error') icon = <IconAlertCircle size={16} />;
  else if (type === 'warning') icon = <IconAlertTriangle size={16} />;
  else if (type === 'info') icon = <IconCheckCircle size={16} />;

  return (
    <aside className={`toast toast-${type}`} role="status" aria-live="polite">
      <div className="toast-icon" aria-hidden="true">{icon}</div>
      <p className="toast-message">{notice.message}</p>
      <button
        type="button"
        className="toast-close"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        <IconClose size={14} />
      </button>
    </aside>
  );
}

/**
 * Accessible Modal Dialog
 */
export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = '560px',
  className = '',
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className={`modal-dialog ${className}`}
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        ref={modalRef}
      >
        <div className="modal-header">
          <div>
            {title && <h2 id="modal-title">{title}</h2>}
            {description && <p className="modal-subtitle">{description}</p>}
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <IconClose size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/**
 * Confirmation Dialog for destructive operations
 */
export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'danger',
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="440px">
      <div className="confirmation-content">
        <p className="confirmation-text">{message}</p>
        <div className="confirmation-actions">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Empty State
 */
export function EmptyState({
  title = 'No items found',
  description = 'There are no items to display at this time.',
  action,
  onAction,
  icon: Icon = IconPackage,
  className = '',
}) {
  return (
    <div className={`empty-state ${className}`}>
      <div className="empty-state-icon" aria-hidden="true">
        <Icon size={32} />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      {action && onAction && (
        <Button variant="primary" onClick={onAction}>
          {action}
        </Button>
      )}
    </div>
  );
}

/**
 * Error State Box
 */
export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="error-state-card" role="alert">
      <div className="error-icon" aria-hidden="true">
        <IconAlertCircle size={28} />
      </div>
      <div className="error-content">
        <h3>{title}</h3>
        {message && <p>{message}</p>}
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * Skeleton Loader for Catalog Grid
 */
export function LoadingGrid({ count = 8 }) {
  return (
    <div className="product-grid" aria-label="Loading products...">
      {Array.from({ length: count }, (_, idx) => (
        <div className="product-card skeleton-card" key={idx} aria-hidden="true">
          <div className="skeleton-box skeleton-img" />
          <div className="skeleton-body">
            <div className="skeleton-box skeleton-tag" />
            <div className="skeleton-box skeleton-title" />
            <div className="skeleton-box skeleton-text" />
            <div className="skeleton-footer">
              <div className="skeleton-box skeleton-price" />
              <div className="skeleton-box skeleton-btn" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton Loader for Tables
 */
export function LoadingTableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="table-skeleton-wrap" aria-label="Loading table...">
      {Array.from({ length: rows }, (_, r) => (
        <div className="table-skeleton-row" key={r} aria-hidden="true">
          {Array.from({ length: cols }, (_, c) => (
            <div className="skeleton-box skeleton-cell" key={c} />
          ))}
        </div>
      ))}
    </div>
  );
}
