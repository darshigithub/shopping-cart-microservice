import { isAdmin } from '../../utils/session';

export default function Header({ session, view, itemCount, onNavigate, onAdmin, onLogout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button type="button" className="brand" onClick={() => onNavigate('shop')} aria-label="Cartly home">
          <span className="brand-mark">C</span>
          <span>Cartly<small>Everyday finds, made simple</small></span>
        </button>
        <nav className="main-nav" aria-label="Primary navigation">
          <button type="button" className={view === 'shop' ? 'active' : ''} onClick={() => onNavigate('shop')}>Shop</button>
          {session && <button type="button" className={view === 'orders' ? 'active' : ''} onClick={() => onNavigate('orders')}>Orders</button>}
          {isAdmin(session) && <button type="button" className={view === 'admin' ? 'active' : ''} onClick={onAdmin}>Admin</button>}
        </nav>
        <div className="header-actions">
          {session ? (
            <>
              <span className="user-chip"><b>{session.user.name?.charAt(0)}</b><span>{session.user.name}<small>{isAdmin(session) ? 'Administrator' : 'Customer'}</small></span></span>
              <button type="button" className="button-quiet" onClick={onLogout}>Sign out</button>
            </>
          ) : <button type="button" className="button-quiet" onClick={() => onNavigate('auth')}>Sign in</button>}
          <button type="button" className="cart-button" onClick={() => session ? onNavigate('cart') : onNavigate('auth')}>
            <span className="cart-icon">Bag</span><span>Cart</span><b>{itemCount || 0}</b>
          </button>
        </div>
      </div>
    </header>
  );
}
