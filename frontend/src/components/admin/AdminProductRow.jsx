import { useState } from 'react';
import { StockBadge } from '../common/Ui';
import { money } from '../../utils/formatters';

export default function AdminProductRow({ product, stock, busy, onEdit, onDelete, onRestock }) {
  const [quantity, setQuantity] = useState(1);
  return (
    <article className="admin-product-row">
      <div className="admin-product-image"><span>{product.name.charAt(0)}</span><img src={product.imageUrl} alt="" onError={(event) => { event.currentTarget.style.display = 'none'; }} /></div>
      <div className="admin-product-copy"><span>{product.category}</span><h3>{product.name}</h3><b>{money.format(product.price)}</b></div>
      <StockBadge quantity={stock} />
      <form className="restock-control" onSubmit={async (event) => { event.preventDefault(); const done = await onRestock(product.id, quantity); if (done) setQuantity(1); }}>
        <input aria-label={`Restock quantity for ${product.name}`} type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        <button disabled={busy === `stock-${product.id}`}>{busy === `stock-${product.id}` ? 'Adding...' : 'Add stock'}</button>
      </form>
      <div className="row-actions"><button type="button" onClick={onEdit}>Edit</button><button type="button" className="danger-link" disabled={busy === `delete-${product.id}`} onClick={onDelete}>Delete</button></div>
    </article>
  );
}
