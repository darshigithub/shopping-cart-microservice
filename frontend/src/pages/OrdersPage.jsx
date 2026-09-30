import { EmptyState, PageHeading, StatusBadge } from '../components/common/Ui';
import { formatDate, money } from '../utils/formatters';

export default function OrdersPage({ orders, busy, onCancel, onShop }) {
  return (
    <section className="page-section section-wrap">
      <PageHeading eyebrow="Purchase history" title="Your orders" description="Track every order from placement to delivery." />
      {!orders.length ? <EmptyState title="No orders yet" description="When you complete checkout, your order will appear here." action="Browse products" onAction={onShop} /> : (
        <div className="order-list">{orders.map((order) => (
          <article className="order-card" key={order.id}>
            <div className="order-head"><div><span>Order</span><h3>#{order.id.slice(0, 8).toUpperCase()}</h3><small>{formatDate(order.createdAt)}</small></div><StatusBadge status={order.status} /></div>
            <div className="order-items">{order.items.map((item) => <div key={`${order.id}-${item.productId}`}><span>{item.quantity} x {item.productName}</span><b>{money.format(item.lineTotal)}</b></div>)}</div>
            <div className="order-foot"><span>Total <b>{money.format(order.total)}</b></span>{order.status === 'PLACED' && <button type="button" className="button-danger-outline" disabled={busy === `order-${order.id}`} onClick={() => onCancel(order.id)}>Cancel order</button>}</div>
          </article>
        ))}</div>
      )}
    </section>
  );
}
