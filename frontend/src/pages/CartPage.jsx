import { EmptyState, PageHeading } from '../components/common/Ui';
import { money } from '../utils/formatters';

export default function CartPage({ cart, busy, onUpdate, onRemove, onCheckout, onShop, paymentMethod, onPaymentMethodChange }) {
  return (
    <section className="page-section section-wrap">
      <PageHeading eyebrow="Your selection" title="Shopping cart" description={`${cart.itemCount || 0} item${cart.itemCount === 1 ? '' : 's'} ready for checkout.`} />
      {!cart.items?.length ? <EmptyState title="Your cart is empty" description="Explore the catalog and add something you love." action="Start shopping" onAction={onShop} /> : (
        <div className="cart-layout">
          <div className="cart-lines">{cart.items.map((item) => (
            <article className="cart-line" key={item.productId}>
              <div className="cart-thumb"><div>{item.name.charAt(0)}</div>{item.imageUrl && <img src={item.imageUrl} alt="" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}</div>
              <div className="cart-info"><span>{item.category}</span><h3>{item.name}</h3><small>{money.format(item.unitPrice)} each</small></div>
              <div className="quantity-control"><button type="button" aria-label={`Decrease ${item.name} quantity`} disabled={busy === `cart-${item.productId}`} onClick={() => onUpdate(item.productId, item.quantity - 1)}>-</button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${item.name} quantity`} disabled={busy === `cart-${item.productId}` || item.quantity >= item.availableQuantity} onClick={() => onUpdate(item.productId, item.quantity + 1)}>+</button></div>
              <b className="line-total">{money.format(item.lineTotal)}</b><button type="button" className="remove-button" onClick={() => onRemove(item.productId)}>Remove</button>
            </article>
          ))}</div>
          <aside className="summary-card"><span className="eyebrow">Order summary</span><h2>{money.format(cart.total)}</h2><div className="summary-row"><span>Subtotal</span><b>{money.format(cart.total)}</b></div><div className="summary-row"><span>Delivery</span><b>Free</b></div><div className="summary-row total"><span>Total</span><b>{money.format(cart.total)}</b></div><fieldset className="payment-methods"><legend>Payment method</legend>{[['UPI','UPI'],['CARD','Card'],['NET_BANKING','Net Banking'],['COD','Cash on Delivery']].map(([value,label]) => <label key={value}><input type="radio" name="paymentMethod" value={value} checked={paymentMethod === value} onChange={(event) => onPaymentMethodChange(event.target.value)} /> {label}</label>)}</fieldset><button type="button" className="button-primary full-width" disabled={busy === 'checkout'} onClick={onCheckout}>{busy === 'checkout' ? 'Processing payment...' : 'Place order'}</button><small>No card number, CVV, PIN, or banking credentials are collected in this POC.</small></aside>
        </div>
      )}
    </section>
  );
}
