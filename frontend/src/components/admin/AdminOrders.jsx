import React, { useMemo, useState } from 'react';
import { formatDate, money } from '../../utils/formatters';
import {
  IconCheckCircle,
  IconClose,
  IconPackage,
  IconSearch,
  IconShield,
  IconTruck,
} from '../common/Icons';
import {
  Button,
  ConfirmationDialog,
  EmptyState,
  PageHeading,
  StatusBadge,
} from '../common/Ui';

export default function AdminOrders({
  orders = [],
  busy = '',
  onTransitionOrder,
}) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expandedOrders, setExpandedOrders] = useState({});
  const [transitionCandidate, setTransitionCandidate] = useState(null);

  const orderStats = useMemo(() => {
    let toShip = 0;
    let inTransit = 0;
    let delivered = 0;
    let cancelled = 0;

    orders.forEach((o) => {
      if (['PLACED', 'CONFIRMED'].includes(o.status)) toShip++;
      else if (o.status === 'SHIPPED') inTransit++;
      else if (o.status === 'DELIVERED') delivered++;
      else if (o.status === 'CANCELLED') cancelled++;
    });

    return { toShip, inTransit, delivered, cancelled };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      let matchFilter = true;
      if (filter === 'TO_SHIP') matchFilter = ['PLACED', 'CONFIRMED'].includes(o.status);
      else if (filter === 'SHIPPED') matchFilter = o.status === 'SHIPPED';
      else if (filter === 'DELIVERED') matchFilter = o.status === 'DELIVERED';
      else if (filter === 'CANCELLED') matchFilter = o.status === 'CANCELLED';

      const matchSearch =
        !q ||
        o.id?.toLowerCase().includes(q) ||
        o.paymentMethod?.toLowerCase().includes(q) ||
        o.items?.some((i) => i.productName?.toLowerCase().includes(q));

      return matchFilter && matchSearch;
    });
  }, [orders, filter, search]);

  function toggleExpand(orderId) {
    setExpandedOrders((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  }

  function handleTriggerTransition() {
    if (transitionCandidate) {
      onTransitionOrder(transitionCandidate.orderId, transitionCandidate.action);
      setTransitionCandidate(null);
    }
  }

  return (
    <div className="admin-orders-view">
      <PageHeading
        eyebrow="Order Service"
        title="Order Fulfillment Queue"
        description="Process orders through the dispatch lifecycle. Status changes emit Kafka events to notify customers."
      />

      {/* Filter Tabs */}
      <div className="orders-filter-tabs" role="tablist">
        <button
          type="button"
          className={`order-filter-btn ${filter === 'ALL' ? 'active' : ''}`}
          onClick={() => setFilter('ALL')}
        >
          All Orders ({orders.length})
        </button>
        <button
          type="button"
          className={`order-filter-btn ${filter === 'TO_SHIP' ? 'active' : ''}`}
          onClick={() => setFilter('TO_SHIP')}
          style={orderStats.toShip > 0 ? { color: 'var(--color-primary)' } : undefined}
        >
          Awaiting Shipment ({orderStats.toShip})
        </button>
        <button
          type="button"
          className={`order-filter-btn ${filter === 'SHIPPED' ? 'active' : ''}`}
          onClick={() => setFilter('SHIPPED')}
          style={orderStats.inTransit > 0 ? { color: 'var(--color-info)' } : undefined}
        >
          In Transit ({orderStats.inTransit})
        </button>
        <button
          type="button"
          className={`order-filter-btn ${filter === 'DELIVERED' ? 'active' : ''}`}
          onClick={() => setFilter('DELIVERED')}
        >
          Delivered ({orderStats.delivered})
        </button>
        <button
          type="button"
          className={`order-filter-btn ${filter === 'CANCELLED' ? 'active' : ''}`}
          onClick={() => setFilter('CANCELLED')}
        >
          Cancelled ({orderStats.cancelled})
        </button>
      </div>

      <div className="data-table-container">
        {/* Table Toolbar */}
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrap" style={{ maxWidth: '360px' }}>
              <IconSearch className="search-icon" size={16} />
              <input
                type="text"
                className="search-input"
                placeholder="Search by Order ID or item..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <IconClose size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="table-toolbar-right">
            <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              Showing <strong>{filteredOrders.length}</strong> of {orders.length} orders
            </span>
          </div>
        </div>

        {/* Data Table */}
        {filteredOrders.length === 0 ? (
          <EmptyState
            icon={IconShield}
            title="No orders found"
            description={
              search || filter !== 'ALL'
                ? 'No orders matched the selected filter or search criteria.'
                : 'No orders have been submitted to the platform yet.'
            }
            action={search || filter !== 'ALL' ? 'Reset Filters' : undefined}
            onAction={() => { setSearch(''); setFilter('ALL'); }}
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order Reference</th>
                  <th>Placed Date</th>
                  <th>Items & Quantity</th>
                  <th>Order Total</th>
                  <th>Payment</th>
                  <th>Fulfillment Status</th>
                  <th style={{ textAlign: 'right' }}>Operational Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const shortId = order.id ? order.id.slice(0, 8).toUpperCase() : 'ORDER';
                  const isBusy = busy === `order-${order.id}`;
                  const isExpanded = Boolean(expandedOrders[order.id]);
                  const totalUnits = order.items?.reduce((acc, i) => acc + (i.quantity || 0), 0) || 0;

                  return (
                    <React.Fragment key={order.id}>
                      <tr>
                        <td>
                          <div>
                            <strong style={{ color: 'var(--color-text)', fontSize: '14px' }}>
                              #{shortId}
                            </strong>
                            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                              {order.id}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>{formatDate(order.createdAt)}</div>
                        </td>
                        <td>
                          <div>
                            <span>{totalUnits} items</span>
                            <button
                              type="button"
                              onClick={() => toggleExpand(order.id)}
                              style={{
                                marginLeft: '8px',
                                fontSize: '11px',
                                color: 'var(--color-primary)',
                                textDecoration: 'underline',
                              }}
                            >
                              {isExpanded ? 'Hide details' : 'View breakdown'}
                            </button>
                          </div>
                        </td>
                        <td>
                          <strong style={{ fontSize: '14px', color: 'var(--color-text)' }}>
                            {money.format(order.total)}
                          </strong>
                        </td>
                        <td>
                          <span className="user-role-badge">
                            {order.paymentMethod || 'COD'}
                          </span>
                        </td>
                        <td>
                          <StatusBadge status={order.status} />
                        </td>
                        <td>
                          <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                            {['CONFIRMED', 'PLACED'].includes(order.status) ? (
                              <Button
                                variant="primary"
                                size="sm"
                                icon={IconTruck}
                                loading={isBusy}
                                disabled={isBusy}
                                onClick={() =>
                                  setTransitionCandidate({
                                    orderId: order.id,
                                    shortId,
                                    action: 'ship',
                                    actionLabel: 'Mark Shipped',
                                    targetStatus: 'SHIPPED',
                                  })
                                }
                              >
                                Mark Shipped
                              </Button>
                            ) : order.status === 'SHIPPED' ? (
                              <Button
                                variant="secondary"
                                size="sm"
                                icon={IconCheckCircle}
                                loading={isBusy}
                                disabled={isBusy}
                                onClick={() =>
                                  setTransitionCandidate({
                                    orderId: order.id,
                                    shortId,
                                    action: 'deliver',
                                    actionLabel: 'Mark Delivered',
                                    targetStatus: 'DELIVERED',
                                  })
                                }
                              >
                                Mark Delivered
                              </Button>
                            ) : (
                              <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                                Terminal State
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Expanded item details row */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={7} style={{ backgroundColor: 'var(--color-bg-subtle)', padding: '16px 20px' }}>
                            <div style={{ maxWidth: '600px' }}>
                              <h4 style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px', color: 'var(--color-text-secondary)' }}>
                                Order Items Breakdown:
                              </h4>
                              <table className="order-expand-table">
                                <thead>
                                  <tr>
                                    <th style={{ background: 'transparent' }}>Item</th>
                                    <th style={{ background: 'transparent' }}>Qty</th>
                                    <th style={{ background: 'transparent' }}>Unit Price</th>
                                    <th style={{ background: 'transparent', textAlign: 'right' }}>Total</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {order.items?.map((item, idx) => (
                                    <tr key={item.productId || idx}>
                                      <td>{item.productName}</td>
                                      <td>{item.quantity}</td>
                                      <td>{money.format(item.unitPrice)}</td>
                                      <td style={{ textAlign: 'right', fontWeight: '600' }}>
                                        {money.format(item.lineTotal)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Dialog for order status transition */}
      <ConfirmationDialog
        isOpen={Boolean(transitionCandidate)}
        onClose={() => setTransitionCandidate(null)}
        onConfirm={handleTriggerTransition}
        title={`Confirm: ${transitionCandidate?.actionLabel}?`}
        message={`Are you sure you want to transition order #${transitionCandidate?.shortId} to ${transitionCandidate?.targetStatus}? This will persist the new status in Order Service and emit a Kafka notification event.`}
        confirmLabel={transitionCandidate?.actionLabel || 'Confirm'}
        cancelLabel="Cancel"
        confirmVariant="primary"
        loading={busy === `order-${transitionCandidate?.orderId}`}
      />
    </div>
  );
}
