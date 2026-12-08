import React, { useState } from 'react';
import { money } from '../../utils/formatters';
import { IconBag, IconMinus, IconPlus } from '../common/Icons';
import { Button, Modal, StockBadge } from '../common/Ui';

export default function ProductDetailModal({
  product,
  stock = 0,
  busy = false,
  isOpen = false,
  onClose,
  onAddWithQuantity,
}) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const isOutOfStock = stock <= 0;
  const maxAvailable = Math.max(0, stock);

  function increment() {
    if (quantity < maxAvailable) {
      setQuantity((q) => q + 1);
    }
  }

  function decrement() {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  }

  function handleAdd() {
    if (onAddWithQuantity && quantity > 0 && quantity <= maxAvailable) {
      onAddWithQuantity(product.id, quantity);
      onClose();
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
      description={product.category}
      maxWidth="640px"
    >
      <div className="product-detail-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: '24px' }}>
        <div className="product-detail-img-wrap" style={{ position: 'relative', aspectRatio: '1', borderRadius: '10px', overflow: 'hidden', backgroundColor: 'var(--color-bg-subtle)', border: '1px solid var(--color-border)' }}>
          <div className="image-fallback" aria-hidden="true" style={{ fontSize: '64px' }}>
            {product.name ? product.name.charAt(0).toUpperCase() : 'C'}
          </div>
          {product.imageUrl && (
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'relative' }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}
          <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
            <StockBadge quantity={stock} />
          </div>
        </div>

        <div className="product-detail-info" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '14px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-primary)' }}>
              {product.category}
            </span>
            <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text)', marginTop: '4px' }}>
              {money.format(product.price)}
            </div>
            <small style={{ color: 'var(--color-text-muted)' }}>Inclusive of all taxes • Cash on Delivery available</small>
          </div>

          <div style={{ marginBottom: '20px', flex: 1 }}>
            <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-text)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
              Description
            </h4>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
              {product.description}
            </p>
          </div>

          {!isOutOfStock ? (
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text)' }}>Quantity:</span>
                <div className="quantity-control">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={decrement}
                    disabled={quantity <= 1 || busy}
                    aria-label="Decrease quantity"
                  >
                    <IconMinus size={14} />
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={increment}
                    disabled={quantity >= maxAvailable || busy}
                    aria-label="Increase quantity"
                  >
                    <IconPlus size={14} />
                  </button>
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                className="btn-full"
                loading={busy}
                disabled={busy || isOutOfStock}
                onClick={handleAdd}
              >
                <IconBag size={16} />
                <span>Add {quantity} to Cart ({money.format(product.price * quantity)})</span>
              </Button>
            </div>
          ) : (
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
              <Button variant="secondary" size="md" className="btn-full" disabled>
                Currently Out of Stock
              </Button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
