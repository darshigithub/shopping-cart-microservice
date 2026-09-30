import { useState } from 'react';
import AdminProductRow from '../components/admin/AdminProductRow';
import ProductForm from '../components/admin/ProductForm';
import { PageHeading, StatusBadge, StockBadge } from '../components/common/Ui';
import { formatDate, money } from '../utils/formatters';

function AdminTab({ id, current, onSelect, label, count }) {
  return <button type="button" className={current === id ? 'active' : ''} onClick={() => onSelect(id)}>{label}{count !== undefined && <span>{count}</span>}</button>;
}

function MetricCard({ label, value, detail, tone }) {
  return <article className={`metric-card metric-${tone}`}><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

export default function AdminPage({ products, inventory, orders, busy, onSave, onDelete, onRestock, onTransition, onRefresh }) {
  const [tab, setTab] = useState('overview');
  const [editing, setEditing] = useState(null);
  const lowStock = products.filter((product) => (inventory[product.id]?.availableQuantity ?? 0) < 5);
  const openOrders = orders.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.status));
  const deliveredValue = orders.filter((order) => order.status === 'DELIVERED').reduce((sum, order) => sum + Number(order.total), 0);

  function edit(product) {
    setEditing(product);
    setTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <section className="admin-page section-wrap">
      <div className="admin-title-row"><PageHeading eyebrow="Administrator workspace" title="Store operations" description="Manage the catalog, inventory, and order fulfillment from one place." /><button type="button" className="button-secondary" onClick={onRefresh}>Refresh data</button></div>
      <div className="admin-tabs"><AdminTab id="overview" current={tab} onSelect={setTab} label="Overview" /><AdminTab id="products" current={tab} onSelect={setTab} label="Products" count={products.length} /><AdminTab id="orders" current={tab} onSelect={setTab} label="Orders" count={openOrders.length} /></div>

      {tab === 'overview' && <div className="admin-overview">
        <div className="metric-grid"><MetricCard label="Catalog products" value={products.length} detail={`${new Set(products.map((product) => product.category)).size} categories`} tone="violet" /><MetricCard label="Low stock" value={lowStock.length} detail="Fewer than 5 units" tone="orange" /><MetricCard label="Open orders" value={openOrders.length} detail="Awaiting fulfillment" tone="blue" /><MetricCard label="Delivered value" value={money.format(deliveredValue)} detail={`${orders.filter((order) => order.status === 'DELIVERED').length} completed orders`} tone="green" /></div>
        <div className="overview-columns">
          <div className="panel"><div className="panel-head"><div><span className="eyebrow">Needs attention</span><h2>Low inventory</h2></div><button type="button" onClick={() => setTab('products')}>Manage products</button></div>{lowStock.length ? lowStock.slice(0, 6).map((product) => <div className="attention-row" key={product.id}><span className="mini-avatar">{product.name.charAt(0)}</span><div><b>{product.name}</b><small>{product.category}</small></div><StockBadge quantity={inventory[product.id]?.availableQuantity ?? 0} /></div>) : <p className="panel-empty">Inventory looks healthy.</p>}</div>
          <div className="panel"><div className="panel-head"><div><span className="eyebrow">Fulfillment</span><h2>Recent orders</h2></div><button type="button" onClick={() => setTab('orders')}>View all orders</button></div>{orders.length ? orders.slice(0, 6).map((order) => <div className="attention-row" key={order.id}><span className="mini-avatar order-avatar">#</span><div><b>#{order.id.slice(0, 8).toUpperCase()}</b><small>{formatDate(order.createdAt)}</small></div><StatusBadge status={order.status} /></div>) : <p className="panel-empty">No orders have been placed.</p>}</div>
        </div>
      </div>}

      {tab === 'products' && <div className="admin-product-layout">
        <ProductForm editing={editing} busy={busy === 'product-save'} onCancel={() => setEditing(null)} onSave={async (form) => { const saved = await onSave(form, editing?.id); if (saved) setEditing(null); }} />
        <div className="panel product-management"><div className="panel-head"><div><span className="eyebrow">Current catalog</span><h2>{products.length} products</h2></div></div><div className="admin-product-list">{products.map((product) => <AdminProductRow key={product.id} product={product} stock={inventory[product.id]?.availableQuantity ?? 0} busy={busy} onEdit={() => edit(product)} onDelete={() => onDelete(product)} onRestock={onRestock} />)}</div></div>
      </div>}

      {tab === 'orders' && <div className="panel order-management">
        <div className="panel-head"><div><span className="eyebrow">Fulfillment queue</span><h2>All orders</h2></div><small>{openOrders.length} require action</small></div>
        {!orders.length ? <p className="panel-empty">No orders have been placed.</p> : <div className="table-scroll"><table><thead><tr><th>Order</th><th>Placed</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><b>#{order.id.slice(0, 8).toUpperCase()}</b></td><td>{formatDate(order.createdAt)}</td><td>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td><td><b>{money.format(order.total)}</b></td><td><StatusBadge status={order.status} /></td><td>{order.status === 'PLACED' ? <button type="button" className="table-action" disabled={busy === `order-${order.id}`} onClick={() => onTransition(order.id, 'ship')}>Mark shipped</button> : order.status === 'SHIPPED' ? <button type="button" className="table-action" disabled={busy === `order-${order.id}`} onClick={() => onTransition(order.id, 'deliver')}>Mark delivered</button> : <span className="muted">No action</span>}</td></tr>)}</tbody></table></div>}
      </div>}
    </section>
  );
}
