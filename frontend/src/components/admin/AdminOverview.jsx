import React from 'react';
import { formatDate, money } from '../../utils/formatters';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconLayers,
  IconPackage,
  IconTruck,
} from '../common/Icons';
import { Button, StatusBadge, StockBadge } from '../common/Ui';

export default function AdminOverview({
  products = [],
  inventory = {},
  orders = [],
  busy = '',
  onNavigateTab,
  onTransitionOrder,
  onRestockProduct,
}) {
  // Accurate calculations from available data
  const totalProducts = products.length;

  const outOfStockProducts = products.filter(
    (p) => (inventory[p.id]?.availableQuantity ?? 0) === 0,
  );

  const lowStockProducts = products.filter((p) => {
    const qty = inventory[p.id]?.availableQuantity ?? 0;
    return qty > 0 && qty < 5;
  });

  const ordersAwaitingShipment = orders.filter((o) =>
    ['PLACED', 'CONFIRMED'].includes(o.status),
  );

  const ordersAwaitingDelivery = orders.filter((o) => o.status === 'SHIPPED');

  const deliveredOrders = orders.filter((o) => o.status === 'DELIVERED');
  const deliveredRevenue = deliveredOrders.reduce(
    (sum, o) => sum + Number(o.total || 0),
    0,
  );

  return (
    <div className="admin-overview-view">
      {/* KPI Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Catalog Listings</span>
            <div className="metric-icon-wrap metric-icon-indigo">
              <IconPackage size={18} />
            </div>
          </div>
          <div className="metric-value">{totalProducts}</div>
          <div className="metric-desc">Across all active categories</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Low Stock Units</span>
            <div className="metric-icon-wrap metric-icon-amber">
              <IconAlertTriangle size={18} />
            </div>
          </div>
          <div className="metric-value">{lowStockProducts.length}</div>
          <div className="metric-desc">Fewer than 5 units remaining</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Out of Stock</span>
            <div className="metric-icon-wrap metric-icon-red">
              <IconLayers size={18} />
            </div>
          </div>
          <div className="metric-value">{outOfStockProducts.length}</div>
          <div className="metric-desc">Currently unavailable in store</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Awaiting Shipment</span>
            <div className="metric-icon-wrap metric-icon-blue">
              <IconTruck size={18} />
            </div>
          </div>
          <div className="metric-value">{ordersAwaitingShipment.length}</div>
          <div className="metric-desc">Orders pending packing & dispatch</div>
        </div>
      </div>

      {/* Additional operational metric banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="metric-icon-wrap metric-icon-green">
            <IconCheckCircle size={18} />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-text)' }}>
              Completed Deliveries: {deliveredOrders.length} Orders
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
              Total fulfilled order volume: {money.format(deliveredRevenue)}
            </div>
          </div>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
          Shipped awaiting delivery: <strong>{ordersAwaitingDelivery.length}</strong>
        </div>
      </div>

      {/* Actionable Attention Lists */}
      <div className="overview-grid">
        {/* Low & Out of Stock Attention */}
        <div className="attention-panel">
          <div className="attention-panel-header">
            <span className="attention-panel-title">Inventory Attention</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {outOfStockProducts.length > 0 && (
                <span className="attention-panel-badge warning">
                  {outOfStockProducts.length} Out of Stock
                </span>
              )}
              {lowStockProducts.length > 0 && (
                <span className="attention-panel-badge warning">
                  {lowStockProducts.length} Low Stock
                </span>
              )}
            </div>
          </div>

          <div className="attention-list">
            {[...outOfStockProducts, ...lowStockProducts].length === 0 ? (
              <div className="attention-empty">
                All catalog inventory levels are healthy (5+ units available).
              </div>
            ) : (
              [...outOfStockProducts, ...lowStockProducts].slice(0, 5).map((p) => {
                const stock = inventory[p.id]?.availableQuantity ?? 0;
                return (
                  <div className="attention-item" key={p.id}>
                    <div className="attention-item-left">
                      <div className="attention-thumb">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt=""
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        ) : (
                          p.name?.charAt(0) || 'C'
                        )}
                      </div>
                      <div className="attention-info">
                        <div className="attention-name">{p.name}</div>
                        <div className="attention-sub">{p.category} • {money.format(p.price)}</div>
                      </div>
                    </div>

                    <div className="attention-item-right">
                      <StockBadge quantity={stock} />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onNavigateTab('inventory')}
                      >
                        Restock
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {[...outOfStockProducts, ...lowStockProducts].length > 5 && (
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--color-border)', textAlign: 'right' }}>
              <Button
                variant="quiet"
                size="sm"
                onClick={() => onNavigateTab('inventory')}
              >
                View all in Inventory →
              </Button>
            </div>
          )}
        </div>

        {/* Orders Requiring Action */}
        <div className="attention-panel">
          <div className="attention-panel-header">
            <span className="attention-panel-title">Fulfillment Attention</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {ordersAwaitingShipment.length > 0 && (
                <span className="attention-panel-badge info">
                  {ordersAwaitingShipment.length} To Ship
                </span>
              )}
              {ordersAwaitingDelivery.length > 0 && (
                <span className="attention-panel-badge info">
                  {ordersAwaitingDelivery.length} In Transit
                </span>
              )}
            </div>
          </div>

          <div className="attention-list">
            {[...ordersAwaitingShipment, ...ordersAwaitingDelivery].length === 0 ? (
              <div className="attention-empty">
                No orders currently require shipment or delivery confirmation.
              </div>
            ) : (
              [...ordersAwaitingShipment, ...ordersAwaitingDelivery].slice(0, 5).map((order) => {
                const isToShip = ['PLACED', 'CONFIRMED'].includes(order.status);
                const isBusy = busy === `order-${order.id}`;

                return (
                  <div className="attention-item" key={order.id}>
                    <div className="attention-item-left">
                      <div className="attention-thumb" style={{ backgroundColor: 'var(--color-primary-subtle)' }}>
                        #
                      </div>
                      <div className="attention-info">
                        <div className="attention-name">
                          #{order.id.slice(0, 8).toUpperCase()} • {money.format(order.total)}
                        </div>
                        <div className="attention-sub">
                          {formatDate(order.createdAt)} • {order.items?.length || 0} items
                        </div>
                      </div>
                    </div>

                    <div className="attention-item-right">
                      <StatusBadge status={order.status} />
                      {isToShip ? (
                        <Button
                          variant="primary"
                          size="sm"
                          loading={isBusy}
                          disabled={isBusy}
                          onClick={() => onTransitionOrder(order.id, 'ship')}
                        >
                          Mark Shipped
                        </Button>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={isBusy}
                          disabled={isBusy}
                          onClick={() => onTransitionOrder(order.id, 'deliver')}
                        >
                          Mark Delivered
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {[...ordersAwaitingShipment, ...ordersAwaitingDelivery].length > 5 && (
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--color-border)', textAlign: 'right' }}>
              <Button
                variant="quiet"
                size="sm"
                onClick={() => onNavigateTab('orders')}
              >
                View all in Orders →
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
