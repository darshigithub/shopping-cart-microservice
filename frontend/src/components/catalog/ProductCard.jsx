import React from 'react';
import { money } from '../../utils/formatters';
import { IconBag } from '../common/Icons';
import { Button, StockBadge } from '../common/Ui';

export default function ProductCard({
  product,
  stock = 0,
  busy = false,
  onAdd,
  onViewDetails,
}) {
  const isOutOfStock = stock <= 0;

  function handleCardClick() {
    if (onViewDetails) {
      onViewDetails(product);
    }
  }

  function handleAdd(e) {
    e.stopPropagation();
    if (!isOutOfStock && !busy) {
      onAdd();
    }
  }

  return (
    <article
      className="product-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={`View details for ${product.name}`}
    >
      <div className="card-image-wrap">
        <div className="image-fallback" aria-hidden="true">
          {product.name ? product.name.charAt(0).toUpperCase() : 'C'}
        </div>
        {product.imageUrl && (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="card-image"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        <div className="card-badge-wrap">
          <StockBadge quantity={stock} />
        </div>
      </div>

      <div className="card-body">
        <span className="card-category">{product.category}</span>
        <h3 className="card-title" title={product.name}>
          {product.name}
        </h3>
        <p className="card-desc">{product.description}</p>

        <div className="card-footer">
          <div className="card-price">
            {money.format(product.price)}
            <small>incl. all taxes</small>
          </div>
          <Button
            variant={isOutOfStock ? 'secondary' : 'primary'}
            size="sm"
            disabled={isOutOfStock || busy}
            loading={busy}
            onClick={handleAdd}
            aria-label={isOutOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
          >
            {isOutOfStock ? (
              'Sold Out'
            ) : (
              <>
                <IconBag size={14} />
                <span>Add</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
