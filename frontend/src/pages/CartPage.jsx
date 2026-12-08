import React from 'react';
import { money } from '../utils/formatters';
import { IconBag, IconMinus, IconPlus, IconShield, IconStore, IconTrash } from '../components/common/Icons';
import { Button, EmptyState, PageHeading } from '../components/common/Ui';

export default function CartPage({
  cart = { items: [], total: 0, itemCount: 0 },
  busy = '',
  onUpdate,
  onRemove,
  onCheckout,
  onShop,
  paymentMethod = 'COD',
  onPaymentMethodChange,
}) {
  const methods = [
    {
      value: 'COD',
      title: 'Cash on Delivery (COD)',
      description: 'Pay cash when your package arrives at your doorstep.',
    },
    {
      value: 'UPI',
      title: 'Instant UPI',
      description: 'Mock authorization via GPay, PhonePe, or Paytm.',
    },
    {
      value: 'CARD',
      title: 'Credit or Debit Card',
      description: 'Simulated card payment gateway.',
    },
    {
      value: 'NET_BANKING',
      title: 'Net Banking',
      description: 'Simulated direct bank transfer authorization.',
    },
  ];

  const items = cart.items || [];
  const isEmpty = items.length === 0;

  return (
    <div className="container" style={{ padding: '36px 0 60px' }}>
      <PageHeading
        eyebrow="Shopping Cart"
        title="Review Your Selection"
        description={`${cart.itemCount || 0} item${cart.itemCount === 1 ? '' : 's'} in your cart.`}
      />

      {isEmpty ? (
        <EmptyState
          icon={IconBag}
          title="Your shopping cart is empty"
          description="Looks like you have not added any items yet. Discover our latest collection and find what you need."
          action="Explore Catalog"
          onAction={onShop}
        />
      ) : (
        <div className="cart-layout">
          {/* Cart Item Lines */}
          <div className="cart-items-card">
            {items.map((item) => {
              const maxStock = item.availableQuantity ?? Infinity;
              const isAtMax = item.quantity >= maxStock;
              const isItemBusy = busy === `cart-${item.productId}`;

              return (
                <div className="cart-item-row" key={item.productId}>
                  <div className="cart-item-thumb">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    ) : (
                      <div className="image-fallback" style={{ fontSize: '24px' }}>
                        {item.name?.charAt(0) || 'C'}
                      </div>
                    )}
                  </div>

                  <div className="cart-item-details">
                    <span className="cart-item-category">{item.category}</span>
                    <h3 className="cart-item-title" title={item.name}>{item.name}</h3>
                    <span className="cart-item-unit-price">
                      {money.format(item.unitPrice)} each
                    </span>
                  </div>

                  <div className="quantity-control" aria-label={`Quantity for ${item.name}`}>
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={isItemBusy || item.quantity <= 1}
                      onClick={() => onUpdate(item.productId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <IconMinus size={14} />
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={isItemBusy || isAtMax}
                      onClick={() => onUpdate(item.productId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      title={isAtMax ? `Only ${maxStock} units available` : 'Add one more'}
                    >
                      <IconPlus size={14} />
                    </button>
                  </div>

                  <div className="cart-item-total">
                    {money.format(item.lineTotal)}
                  </div>

                  <button
                    type="button"
                    className="cart-remove-btn"
                    disabled={isItemBusy}
                    onClick={() => onRemove(item.productId)}
                    aria-label={`Remove ${item.name} from cart`}
                    title="Remove item"
                  >
                    <IconTrash size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Order Summary & Checkout */}
          <aside className="summary-card">
            <h2 className="summary-title">Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal ({cart.itemCount} items)</span>
              <strong>{money.format(cart.total)}</strong>
            </div>

            <div className="summary-row">
              <span>Standard Delivery</span>
              <span style={{ color: 'var(--color-success)', fontWeight: '600' }}>FREE</span>
            </div>

            <div className="summary-row total-row">
              <span>Total Payable</span>
              <strong>{money.format(cart.total)}</strong>
            </div>

            <fieldset className="payment-methods-fieldset">
              <legend className="payment-methods-legend">Payment Method</legend>
              <div className="payment-options-list">
                {methods.map((method) => {
                  const isSelected = paymentMethod === method.value;
                  return (
                    <label
                      key={method.value}
                      className={`payment-option-label ${isSelected ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={isSelected}
                        onChange={(e) => onPaymentMethodChange(e.target.value)}
                      />
                      <div className="payment-option-info">
                        <strong>{method.title}</strong>
                        <small>{method.description}</small>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="payment-assurance-box">
              <IconShield size={18} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
              <span>Simulated demo checkout. No financial information is collected or charged.</span>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="btn-full"
              loading={busy === 'checkout'}
              disabled={busy === 'checkout' || isEmpty}
              onClick={onCheckout}
            >
              {busy === 'checkout'
                ? 'Processing Order...'
                : paymentMethod === 'COD'
                ? `Place COD Order (${money.format(cart.total)})`
                : `Pay ${money.format(cart.total)}`}
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}
