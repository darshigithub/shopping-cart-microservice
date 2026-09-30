export function FormField({ label, ...inputProps }) {
  return <label className="field"><span>{label}</span><input {...inputProps} /></label>;
}

export function PageHeading({ eyebrow, title, description }) {
  return <div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>;
}

export function EmptyState({ title, description, action, onAction }) {
  return <div className="empty-state"><span>C</span><h2>{title}</h2><p>{description}</p><button type="button" className="button-primary" onClick={onAction}>{action}</button></div>;
}

export function LoadingGrid() {
  return <div className="product-grid">{Array.from({ length: 8 }, (_, index) => <div className="product-card skeleton" key={index}><div /><span /><span /><span /></div>)}</div>;
}

export function StockBadge({ quantity }) {
  const level = quantity === 0 ? 'out' : quantity < 5 ? 'low' : 'good';
  return <span className={`stock-badge stock-${level}`}>{quantity === 0 ? 'Out of stock' : `${quantity} in stock`}</span>;
}

export function StatusBadge({ status }) {
  return <span className={`status-badge status-${status?.toLowerCase()}`}>{status?.replaceAll('_', ' ')}</span>;
}

export function Toast({ notice, onDismiss }) {
  if (!notice) return null;
  return (
    <div className={`toast toast-${notice.type}`} role="status">
      <span>{notice.type === 'error' ? '!' : notice.type === 'info' ? 'i' : 'OK'}</span>
      <p>{notice.message}</p>
      <button type="button" aria-label="Dismiss notification" onClick={onDismiss}>x</button>
    </div>
  );
}
