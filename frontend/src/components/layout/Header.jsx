import React, { useState } from 'react';
import { isAdmin } from '../../utils/session';
import {
  IconBag,
  IconClose,
  IconGrid,
  IconLogout,
  IconMenu,
  IconPackage,
  IconSearch,
  IconShield,
  IconStore,
  IconUser,
} from '../common/Icons';

export default function Header({
  session,
  view,
  itemCount = 0,
  query = '',
  onQuery,
  onNavigate,
  onAdmin,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  function handleNav(targetView, hash = '') {
    onNavigate(targetView);
    setMobileMenuOpen(false);
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  }

  function handleAdminClick() {
    onAdmin();
    setMobileMenuOpen(false);
  }

  function handleSearchChange(e) {
    if (onQuery) {
      onQuery(e.target.value);
      if (view !== 'shop') {
        onNavigate('shop');
      }
    }
  }

  function handleSearchClear() {
    if (onQuery) {
      onQuery('');
    }
  }

  return (
    <header className="site-header">
      <div className="header-container">
        {/* Left: Brand */}
        <button
          type="button"
          className="brand"
          onClick={() => handleNav('shop')}
          aria-label="Cartly Storefront Home"
        >
          <div className="brand-mark" aria-hidden="true">C</div>
          <div className="brand-text">
            <span className="brand-name">Cartly</span>
            <span className="brand-tagline">Curated Marketplace</span>
          </div>
        </button>

        {/* Center: Desktop Navigation */}
        <nav className="store-nav" aria-label="Customer navigation">
          <button
            type="button"
            className={`nav-link ${view === 'shop' ? 'active' : ''}`}
            onClick={() => handleNav('shop', 'catalog')}
          >
            Shop
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => handleNav('shop', 'categories')}
          >
            Categories
          </button>
          {session && (
            <button
              type="button"
              className={`nav-link ${view === 'orders' ? 'active' : ''}`}
              onClick={() => handleNav('orders')}
            >
              My Orders
            </button>
          )}
          {isAdmin(session) && (
            <button
              type="button"
              className={`nav-link ${view === 'admin' ? 'active' : ''}`}
              onClick={handleAdminClick}
            >
              Admin Workspace
            </button>
          )}
        </nav>

        {/* Desktop Header Search Field */}
        <div className="header-search-bar" role="search">
          <IconSearch className="header-search-icon" size={16} />
          <input
            type="text"
            className="header-search-input"
            placeholder="Search products, brands, or categories..."
            value={query}
            onChange={handleSearchChange}
            aria-label="Search store products"
          />
          {query && (
            <button
              type="button"
              className="header-search-clear"
              onClick={handleSearchClear}
              aria-label="Clear search"
            >
              <IconClose size={13} />
            </button>
          )}
        </div>

        {/* Right: Actions */}
        <div className="header-actions">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            className="mobile-search-toggle-btn"
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            aria-label="Toggle mobile search"
          >
            <IconSearch size={20} />
          </button>

          {/* Account Menu */}
          {session ? (
            <div className="user-chip" title={`Signed in as ${session.user.name}`}>
              <div className="user-avatar" aria-hidden="true">
                {session.user.name?.charAt(0).toUpperCase()}
              </div>
              <span className="user-name">{session.user.name}</span>
              <span className="user-role-badge">
                {isAdmin(session) ? 'Admin' : 'Customer'}
              </span>
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out"
              >
                <IconLogout size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-quiet btn-sm"
              onClick={() => handleNav('auth')}
            >
              <IconUser size={15} />
              <span>Sign In</span>
            </button>
          )}

          {/* Cart Button */}
          <button
            type="button"
            className="cart-btn"
            onClick={() => (session ? handleNav('cart') : handleNav('auth'))}
            aria-label={`Shopping Cart, ${itemCount} items`}
          >
            <IconBag size={18} />
            <span className="cart-btn-label">Cart</span>
            <span className="cart-count-badge" aria-hidden="true">
              {itemCount || 0}
            </span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <IconClose size={22} /> : <IconMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Expandable Mobile Search Row */}
      {mobileSearchOpen && (
        <div className="mobile-search-row">
          <div className="header-search-bar" style={{ maxWidth: '100%' }}>
            <IconSearch className="header-search-icon" size={16} />
            <input
              type="text"
              className="header-search-input"
              placeholder="Search products..."
              value={query}
              onChange={handleSearchChange}
              autoFocus
              aria-label="Search store products"
            />
            {query && (
              <button
                type="button"
                className="header-search-clear"
                onClick={handleSearchClear}
                aria-label="Clear search"
              >
                <IconClose size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="modal-backdrop mobile-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="modal-dialog mobile-drawer-dialog"
            style={{ maxWidth: '300px', margin: '0 auto auto auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Navigation</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <IconClose size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className={`sidebar-link ${view === 'shop' ? 'active' : ''}`}
                onClick={() => handleNav('shop', 'catalog')}
              >
                <IconStore size={18} />
                <span>Shop Catalog</span>
              </button>
              <button
                type="button"
                className="sidebar-link"
                onClick={() => handleNav('shop', 'categories')}
              >
                <IconGrid size={18} />
                <span>Shop by Category</span>
              </button>
              {session && (
                <button
                  type="button"
                  className={`sidebar-link ${view === 'orders' ? 'active' : ''}`}
                  onClick={() => handleNav('orders')}
                >
                  <IconPackage size={18} />
                  <span>My Orders</span>
                </button>
              )}
              {session && (
                <button
                  type="button"
                  className={`sidebar-link ${view === 'cart' ? 'active' : ''}`}
                  onClick={() => handleNav('cart')}
                >
                  <IconBag size={18} />
                  <span>Shopping Cart ({itemCount || 0})</span>
                </button>
              )}
              {isAdmin(session) && (
                <button
                  type="button"
                  className={`sidebar-link ${view === 'admin' ? 'active' : ''}`}
                  onClick={handleAdminClick}
                >
                  <IconShield size={18} />
                  <span>Admin Workspace</span>
                </button>
              )}
              <div className="sidebar-divider" />
              {session ? (
                <button
                  type="button"
                  className="sidebar-link"
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  style={{ color: 'var(--color-error)' }}
                >
                  <IconLogout size={18} />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="sidebar-link"
                  onClick={() => handleNav('auth')}
                >
                  <IconUser size={18} />
                  <span>Sign In / Register</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
