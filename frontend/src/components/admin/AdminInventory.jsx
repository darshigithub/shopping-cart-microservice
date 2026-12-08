import React, { useMemo, useState } from 'react';
import { money } from '../../utils/formatters';
import { IconClose, IconLayers, IconPlus, IconSearch } from '../common/Icons';
import { Button, EmptyState, PageHeading, StockBadge } from '../common/Ui';

export default function AdminInventory({
  products = [],
  inventory = {},
  busy = '',
  onRestock,
}) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({});

  const stockStats = useMemo(() => {
    let healthy = 0;
    let low = 0;
    let out = 0;
    products.forEach((p) => {
      const q = inventory[p.id]?.availableQuantity ?? 0;
      if (q === 0) out++;
      else if (q < 5) low++;
      else healthy++;
    });
    return { healthy, low, out };
  }, [products, inventory]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const stock = inventory[p.id]?.availableQuantity ?? 0;

      let matchFilter = true;
      if (filter === 'HEALTHY') matchFilter = stock >= 5;
      else if (filter === 'LOW') matchFilter = stock > 0 && stock < 5;
      else if (filter === 'OUT') matchFilter = stock === 0;

      const matchSearch =
        !q ||
        [p.name, p.category].some((field) => field?.toLowerCase().includes(q));

      return matchFilter && matchSearch;
    });
  }, [products, inventory, filter, search]);

  function getQuantity(productId) {
    return quantities[productId] ?? '5';
  }

  function handleQuantityChange(productId, val) {
    setQuantities((prev) => ({ ...prev, [productId]: val }));
  }

  async function handleRestockSubmit(productId, e) {
    e.preventDefault();
    const qtyVal = Number(getQuantity(productId));
    if (!qtyVal || qtyVal < 1 || !Number.isInteger(qtyVal)) {
      alert('Please enter a valid positive whole number of units to add.');
      return;
    }
    const success = await onRestock(productId, qtyVal);
    if (success) {
      setQuantities((prev) => ({ ...prev, [productId]: '5' }));
    }
  }

  return (
    <div className="admin-inventory-view">
      <PageHeading
        eyebrow="Inventory Service"
        title="Inventory & Stock Control"
        description="Monitor real-time product stock, track inventory thresholds, and restock units into available inventory."
      />

      {/* Filter Tabs */}
      <div className="orders-filter-tabs" role="tablist">
        <button
          type="button"
          className={`order-filter-btn ${filter === 'ALL' ? 'active' : ''}`}
          onClick={() => setFilter('ALL')}
        >
          All Items ({products.length})
        </button>
        <button
          type="button"
          className={`order-filter-btn ${filter === 'HEALTHY' ? 'active' : ''}`}
          onClick={() => setFilter('HEALTHY')}
        >
          Healthy Stock ({stockStats.healthy})
        </button>
        <button
          type="button"
          className={`order-filter-btn ${filter === 'LOW' ? 'active' : ''}`}
          onClick={() => setFilter('LOW')}
          style={stockStats.low > 0 ? { color: 'var(--color-warning)' } : undefined}
        >
          Low Stock ({stockStats.low})
        </button>
        <button
          type="button"
          className={`order-filter-btn ${filter === 'OUT' ? 'active' : ''}`}
          onClick={() => setFilter('OUT')}
          style={stockStats.out > 0 ? { color: 'var(--color-error)' } : undefined}
        >
          Out of Stock ({stockStats.out})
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
                placeholder="Search inventory by product name or category..."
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
              Showing <strong>{filteredProducts.length}</strong> items
            </span>
          </div>
        </div>

        {/* Data Table */}
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={IconLayers}
            title="No inventory records found"
            description={
              search || filter !== 'ALL'
                ? 'No items matched the current search or status filter.'
                : 'No products are currently available in the system.'
            }
            action={search || filter !== 'ALL' ? 'Reset Filters' : undefined}
            onAction={() => { setSearch(''); setFilter('ALL'); }}
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Current Stock</th>
                  <th>Inventory Status</th>
                  <th style={{ textAlign: 'right' }}>Add Units to Stock</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const stock = inventory[product.id]?.availableQuantity ?? 0;
                  const isRestocking = busy === `stock-${product.id}`;

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="cell-product">
                          <div className="cell-product-thumb">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt=""
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              />
                            ) : (
                              product.name?.charAt(0) || 'C'
                            )}
                          </div>
                          <div>
                            <div className="cell-product-name">{product.name}</div>
                            <small style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>
                              ID: #{product.id}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="user-role-badge">{product.category}</span>
                      </td>
                      <td>
                        <span className="cell-price">{money.format(product.price)}</span>
                      </td>
                      <td>
                        <strong style={{ fontSize: '14px', color: 'var(--color-text)' }}>
                          {stock} units
                        </strong>
                      </td>
                      <td>
                        <StockBadge quantity={stock} />
                      </td>
                      <td>
                        <form
                          className="quick-restock-form"
                          style={{ justifyContent: 'flex-end' }}
                          onSubmit={(e) => handleRestockSubmit(product.id, e)}
                        >
                          <input
                            type="number"
                            min="1"
                            step="1"
                            className="restock-qty-input"
                            value={getQuantity(product.id)}
                            onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                            aria-label={`Units to add for ${product.name}`}
                            disabled={isRestocking}
                          />
                          <Button
                            type="submit"
                            variant="primary"
                            size="sm"
                            icon={IconPlus}
                            loading={isRestocking}
                            disabled={isRestocking}
                          >
                            Add Stock
                          </Button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
