import React from 'react';
import {
  IconChart,
  IconClose,
  IconLayers,
  IconLogout,
  IconPackage,
  IconShield,
  IconStore,
} from '../common/Icons';

export default function AdminSidebar({
  currentTab = 'overview',
  onSelectTab,
  onBackToStore,
  onLogout,
  counts = { products: 0, lowStock: 0, openOrders: 0 },
  isOpen = false,
  onClose,
}) {
  function handleSelect(tab) {
    onSelectTab(tab);
    if (onClose) onClose();
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="modal-backdrop"
          style={{ zIndex: 45 }}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Administrator Sidebar">
        <div className="sidebar-header">
          <div className="admin-brand-chip">
            <div className="brand-mark" style={{ width: '32px', height: '32px', fontSize: '16px' }}>C</div>
            <div>
              <div className="brand-name" style={{ fontSize: '16px' }}>Cartly Ops</div>
              <span className="admin-brand-badge">Admin Workspace</span>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              className="modal-close-btn mobile-menu-btn"
              onClick={onClose}
              aria-label="Close sidebar"
              style={{ display: 'none' }}
            >
              <IconClose size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={`sidebar-link ${currentTab === 'overview' ? 'active' : ''}`}
            onClick={() => handleSelect('overview')}
          >
            <IconChart size={18} />
            <span>Overview</span>
          </button>

          <button
            type="button"
            className={`sidebar-link ${currentTab === 'products' ? 'active' : ''}`}
            onClick={() => handleSelect('products')}
          >
            <IconPackage size={18} />
            <span>Products</span>
            <span className="sidebar-link-count">{counts.products}</span>
          </button>

          <button
            type="button"
            className={`sidebar-link ${currentTab === 'inventory' ? 'active' : ''}`}
            onClick={() => handleSelect('inventory')}
          >
            <IconLayers size={18} />
            <span>Inventory</span>
            {counts.lowStock > 0 && (
              <span
                className="sidebar-link-count"
                style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)' }}
                title={`${counts.lowStock} low or out of stock items`}
              >
                {counts.lowStock}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`sidebar-link ${currentTab === 'orders' ? 'active' : ''}`}
            onClick={() => handleSelect('orders')}
          >
            <IconShield size={18} />
            <span>Orders</span>
            {counts.openOrders > 0 && (
              <span
                className="sidebar-link-count"
                style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' }}
              >
                {counts.openOrders}
              </span>
            )}
          </button>

          <div className="sidebar-divider" />

          <button
            type="button"
            className="sidebar-link"
            onClick={onBackToStore}
          >
            <IconStore size={18} />
            <span>Back to Store</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link"
            onClick={onLogout}
            style={{ color: 'var(--color-error)' }}
          >
            <IconLogout size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
