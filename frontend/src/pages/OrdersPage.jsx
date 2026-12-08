import React, { useMemo, useState } from 'react';
import { formatDate, money } from '../utils/formatters';
import { IconPackage, IconStore } from '../components/common/Icons';
import { Button, ConfirmationDialog, EmptyState, PageHeading, StatusBadge } from '../components/common/Ui';

export default function OrdersPage({
  orders = [],
  busy = '',
  onCancel,
  onShop,
}) {
  const [filter, setFilter] = useState('ALL');
  const [cancelCandidate, setCancelCandidate] = useState(null);

  const filteredOrders = useMemo(() => {
    if (filter === 'ALL') return orders;
    if (filter === 'ACTIVE') {
      return orders.filter((o) => ['PLACED', 'CONFIRMED', 'SHIPPED'].includes(o.status));
    }
    if (filter === 'DELIVERED') {
      return orders.filter((o) => o.status === 'DELIVERED');
    }
    if (filter === 'CANCELLED') {
      return orders.filter((o) => o.status === 'CANCELLED');
    }
    return orders;
  }, [orders, filter]);

  function getStepState(status, step) {
    const s = (status || '').toUpperCase();
    if (s === 'CANCELLED') return 'cancelled';

    if (step === 'PLACED') {
      return 'completed';
    }
    if (step === 'SHIPPED') {
      if (s === 'SHIPPED' || s === 'DELIVERED') return 'completed';
      return 'current';
    }
    if (step === 'DELIVERED') {
      if (s === 'DELIVERED') return 'completed';
      return 'pending';
    }
    return 'pending';
  }

  function handleConfirmCancel() {
    if (cancelCandidate) {
      onCancel(cancelCandidate.id);
      setCancelCandidate(null);
    }
  }

  return (
    <div className="container" style={{ padding: '36px 0 60px' }}>
      <PageHeading
        eyebrow="Customer Account"
        title="Your Orders"
        description="Track order progress from placement to doorstep delivery. Cash on Delivery and online orders are fulfilled by our team."
      />

      {orders.length > 0 && (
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
            className={`order-filter-btn ${filter === 'ACTIVE' ? 'active' : ''}`}
            onClick={() => setFilter('ACTIVE')}
          >
            In Progress ({orders.filter((o) => ['PLACED', 'CONFIRMED', 'SHIPPED'].includes(o.status)).length})
          </button>
          <button
            type="button"
            className={`order-filter-btn ${filter === 'DELIVERED' ? 'active' : ''}`}
            onClick={() => setFilter('DELIVERED')}
          >
            Delivered ({orders.filter((o) => o.status === 'DELIVERED').length})
          </button>
          <button
            type="button"
            className={`order-filter-btn ${filter === 'CANCELLED' ? 'active' : ''}`}
            onClick={() => setFilter('CANCELLED')}
          >
            Cancelled ({orders.filter((o) => o.status === 'CANCELLED').length})
          </button>
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState
          icon={IconPackage}
          title="No orders yet"
          description="You have not placed any orders. Browse the storefront and check out your first order."
          action="Start Shopping"
          onAction={onShop}
        />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={IconPackage}
          title="No orders in this view"
          description="No orders matched the selected filter."
          action="Show All Orders"
          onAction={() => setFilter('ALL')}
        />
      ) : (
        <div className="orders-grid">
          {filteredOrders.map((order) => {
            const shortId = order.id ? order.id.slice(0, 8).toUpperCase() : 'ORDER';
            const canCancel = order.status === 'PLACED' || order.status === 'CONFIRMED';
            const isCancelling = busy === `order-${order.id}`;

            return (
              <article className="order-card" key={order.id}>
                <div className="order-card-header">
                  <div>
                    <span className="order-id-label">Order Reference</span>
                    <div className="order-id-val">#{shortId}</div>
                    <div className="order-date">{formatDate(order.createdAt)}</div>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                {/* Stepper (only for non-cancelled) */}
                {order.status !== 'CANCELLED' && (
                  <div className="order-stepper" aria-label="Order progress">
                    <div className={`stepper-step ${getStepState(order.status, 'PLACED')}`}>
                      <div className="step-bubble">1</div>
                      <span className="step-label">Placed</span>
                    </div>
                    <div className={`stepper-step ${getStepState(order.status, 'SHIPPED')}`}>
                      <div className="step-bubble">2</div>
                      <span className="step-label">Shipped</span>
                    </div>
                    <div className={`stepper-step ${getStepState(order.status, 'DELIVERED')}`}>
                      <div className="step-bubble">3</div>
                      <span className="step-label">Delivered</span>
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="order-items-list">
                  {order.items?.map((item, idx) => (
                    <div className="order-item-line" key={item.productId || idx}>
                      <span className="order-item-desc">
                        {item.quantity} × {item.productName}
                      </span>
                      <span className="order-item-amount">
                        {money.format(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="order-card-footer">
                  <div className="order-total-info">
                    <small>Payment: {order.paymentMethod || 'COD'}</small>
                    <strong>Total: {money.format(order.total)}</strong>
                  </div>

                  {canCancel && (
                    <Button
                      variant="danger-outline"
                      size="sm"
                      loading={isCancelling}
                      disabled={isCancelling}
                      onClick={() => setCancelCandidate(order)}
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Confirmation Dialog for cancellation */}
      <ConfirmationDialog
        isOpen={Boolean(cancelCandidate)}
        onClose={() => setCancelCandidate(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel this order?"
        message={`Are you sure you want to cancel order #${cancelCandidate?.id?.slice(0, 8).toUpperCase()}? This action will set the order status to Cancelled.`}
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
        confirmVariant="danger"
        loading={busy === `order-${cancelCandidate?.id}`}
      />
    </div>
  );
}
