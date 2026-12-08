import React, { useState } from 'react';
import AdminInventory from '../components/admin/AdminInventory';
import AdminOrders from '../components/admin/AdminOrders';
import AdminOverview from '../components/admin/AdminOverview';
import AdminProducts from '../components/admin/AdminProducts';
import AdminSidebar from '../components/admin/AdminSidebar';
import {
  IconMenu,
  IconRefresh,
  IconStore,
} from '../components/common/Icons';
import { Button } from '../components/common/Ui';

export default function AdminPage({
  products = [],
  inventory = {},
  orders = [],
  busy = '',
  onSaveProduct,
  onDeleteProduct,
  onRestockProduct,
  onTransitionOrder,
  onRefresh,
  onBackToStore,
  onLogout,
  session,
}) {
  const [tab, setTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Compute counts for badges in sidebar
  const lowStockCount = products.filter((p) => {
    const qty = inventory[p.id]?.availableQuantity ?? 0;
    return qty < 5;
  }).length;

  const openOrdersCount = orders.filter((o) =>
    ['PLACED', 'CONFIRMED'].includes(o.status),
  ).length;

  const counts = {
    products: products.length,
    lowStock: lowStockCount,
    openOrders: openOrdersCount,
  };

  const breadcrumbsMap = {
    overview: 'Operations Overview',
    products: 'Catalog / Products',
    inventory: 'Inventory / Stock Levels',
    orders: 'Fulfillment / Orders',
  };

  return (
    <div className="admin-shell">
      {/* Sidebar (Desktop and Mobile Drawer) */}
      <AdminSidebar
        currentTab={tab}
        onSelectTab={(newTab) => {
          setTab(newTab);
          setMobileSidebarOpen(false);
        }}
        onBackToStore={onBackToStore}
        onLogout={onLogout}
        counts={counts}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="admin-main">
        {/* Top Header */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation sidebar"
            >
              <IconMenu size={22} />
            </button>
            <div>
              <div className="breadcrumbs" style={{ margin: 0, fontSize: '11px' }}>
                Admin / {breadcrumbsMap[tab]}
              </div>
              <h2 className="admin-page-title">
                {tab === 'overview' && 'Operations Dashboard'}
                {tab === 'products' && 'Product Catalog'}
                {tab === 'inventory' && 'Stock & Inventory'}
                {tab === 'orders' && 'Order Processing'}
              </h2>
            </div>
          </div>

          <div className="admin-topbar-right">
            <Button
              variant="secondary"
              size="sm"
              icon={IconRefresh}
              loading={busy === 'refresh'}
              onClick={onRefresh}
              title="Refresh catalog and order data"
            >
              Refresh
            </Button>
            <Button
              variant="quiet"
              size="sm"
              icon={IconStore}
              onClick={onBackToStore}
            >
              View Storefront
            </Button>
          </div>
        </header>

        {/* Tab Content */}
        <main className="admin-content-area">
          {tab === 'overview' && (
            <AdminOverview
              products={products}
              inventory={inventory}
              orders={orders}
              busy={busy}
              onNavigateTab={setTab}
              onTransitionOrder={onTransitionOrder}
              onRestockProduct={onRestockProduct}
            />
          )}

          {tab === 'products' && (
            <AdminProducts
              products={products}
              inventory={inventory}
              busy={busy}
              onSaveProduct={onSaveProduct}
              onDeleteProduct={onDeleteProduct}
            />
          )}

          {tab === 'inventory' && (
            <AdminInventory
              products={products}
              inventory={inventory}
              busy={busy}
              onRestock={onRestockProduct}
            />
          )}

          {tab === 'orders' && (
            <AdminOrders
              orders={orders}
              busy={busy}
              onTransitionOrder={onTransitionOrder}
            />
          )}
        </main>
      </div>
    </div>
  );
}
