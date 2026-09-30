import { StockBadge } from '../common/Ui';
import { money } from '../../utils/formatters';

export default function ProductCard({ product, stock, busy, onAdd }) {
  return (
    <article className="product-card">
      <div className="product-image">
        <div className="image-fallback">{product.name.charAt(0)}</div>
        <img src={product.imageUrl} alt={product.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
        <StockBadge quantity={stock} />
      </div>
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-footer">
          <div><b>{money.format(product.price)}</b><small>incl. taxes</small></div>
          <button type="button" className="add-button" onClick={onAdd} disabled={!stock || busy}>{busy ? 'Adding...' : stock ? 'Add to cart' : 'Unavailable'}</button>
        </div>
      </div>
    </article>
  );
}
