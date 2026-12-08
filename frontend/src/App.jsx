import React, { useEffect, useMemo, useState } from 'react';
import { api } from './api/client';
import { Toast } from './components/common/Ui';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';
import CartPage from './pages/CartPage';
import CatalogPage from './pages/CatalogPage';
import OrdersPage from './pages/OrdersPage';
import { clearSession, isAdmin, readSession, saveSession } from './utils/session';

const emptyCart = { items: [], total: 0, itemCount: 0 };

export default function App() {
  const [session, setSession] = useState(readSession);
  const [view, setView] = useState('shop');
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState({});
  const [cart, setCart] = useState(emptyCart);
  const [orders, setOrders] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const token = session?.accessToken;

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category))).sort()],
    [products],
  );

  const visibleProducts = useMemo(() => {
    const search = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category;
      const matchesSearch =
        !search ||
        [product.name, product.category, product.description].some((value) =>
          value?.toLowerCase().includes(search),
        );
      return matchesCategory && matchesSearch;
    });
  }, [products, query, category]);

  function flash(message, type = 'success') {
    setNotice({ message, type });
    window.clearTimeout(window.__shopNoticeTimer);
    window.__shopNoticeTimer = window.setTimeout(() => setNotice(null), 4500);
  }

  async function loadInventory(items) {
    const pairs = await Promise.all(
      items.map(async (product) => {
        try {
          return [product.id, await api(`/api/inventory/${product.id}`)];
        } catch {
          return [product.id, { productId: product.id, availableQuantity: 0, reservedQuantity: 0 }];
        }
      }),
    );
    setInventory(Object.fromEntries(pairs));
  }

  async function refreshCatalog(showLoader = false) {
    if (showLoader) setCatalogLoading(true);
    try {
      const result = await api('/api/products');
      setProducts(result);
      await loadInventory(result);
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setCatalogLoading(false);
    }
  }

  async function refreshCart(activeToken = token) {
    if (!activeToken) return setCart(emptyCart);
    try {
      setCart(await api('/api/carts/me', {}, activeToken));
    } catch (error) {
      flash(error.message, 'error');
    }
  }

  async function refreshOrders(activeToken = token) {
    if (!activeToken) return setOrders([]);
    try {
      setOrders(await api('/api/orders', {}, activeToken));
    } catch (error) {
      flash(error.message, 'error');
    }
  }

  async function refreshAdminOrders(activeToken = token, activeSession = session) {
    if (!activeToken || !isAdmin(activeSession)) return;
    try {
      setAdminOrders(await api('/api/orders/admin', {}, activeToken));
    } catch (error) {
      flash(error.message, 'error');
    }
  }

  useEffect(() => {
    refreshCatalog(true);
  }, []);

  useEffect(() => {
    if (!token) {
      setCart(emptyCart);
      setOrders([]);
      setAdminOrders([]);
      return;
    }
    refreshCart(token);
    refreshOrders(token);
    if (isAdmin(session)) refreshAdminOrders(token, session);
  }, [token]);

  async function authenticate(mode, form) {
    setBusy('auth');
    try {
      if (mode === 'register') {
        await api('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      const auth = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      saveSession(auth);
      setSession(auth);
      setView(isAdmin(auth) ? 'admin' : 'shop');
      flash(mode === 'register' ? 'Account created. Welcome to Cartly!' : `Welcome back, ${auth.user.name}.`);
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  async function addToCart(productId, quantity = 1) {
    if (!token) {
      setView('auth');
      flash('Please sign in or create an account to add items to your cart.', 'info');
      return;
    }
    setBusy(`add-${productId}`);
    try {
      const updatedCart = await api(
        `/api/carts/me/items/${productId}`,
        { method: 'POST', body: JSON.stringify({ quantity }) },
        token,
      );
      setCart(updatedCart);
      flash(`Added ${quantity > 1 ? `${quantity} items` : 'item'} to your cart.`);
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  async function updateCart(productId, quantity) {
    if (quantity < 1) return removeFromCart(productId);
    setBusy(`cart-${productId}`);
    try {
      setCart(
        await api(
          `/api/carts/me/items/${productId}`,
          { method: 'PUT', body: JSON.stringify({ quantity }) },
          token,
        ),
      );
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  async function removeFromCart(productId) {
    setBusy(`cart-${productId}`);
    try {
      await api(`/api/carts/me/items/${productId}`, { method: 'DELETE' }, token);
      await refreshCart();
      flash('Product removed from your cart.', 'info');
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  async function checkout() {
    setBusy('checkout');
    try {
      const order = await api(
        '/api/orders/checkout',
        { method: 'POST', body: JSON.stringify({ paymentMethod }) },
        token,
      );
      if (order.status === 'CONFIRMED' || order.status === 'PLACED') {
        setCart(emptyCart);
      }
      await Promise.all([refreshOrders(), refreshCatalog()]);
      setView('orders');
      if (order.status === 'CONFIRMED' || order.status === 'PLACED') {
        flash(`Order #${order.id.slice(0, 8).toUpperCase()} placed successfully!`);
      } else {
        flash(
          `Payment authorization failed for order #${order.id.slice(0, 8)}. Your cart items have been preserved.`,
          'error',
        );
      }
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  async function cancelOrder(orderId) {
    setBusy(`order-${orderId}`);
    try {
      await api(`/api/orders/${orderId}/cancel`, { method: 'POST' }, token);
      await refreshOrders();
      flash('Order has been cancelled.', 'info');
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  async function openAdmin() {
    setView('admin');
    await Promise.all([refreshCatalog(), refreshAdminOrders()]);
  }

  async function saveProduct(form, editingId) {
    setBusy('product-save');
    let createdProduct = null;
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        imageUrl: form.imageUrl.trim(),
      };

      createdProduct = await api(
        editingId ? `/api/products/${editingId}` : '/api/products',
        { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(payload) },
        token,
      );

      // If this is a new product and an initial stock was specified
      const initialStockQty = Number(form.initialStock);
      if (!editingId && initialStockQty > 0) {
        try {
          await api(
            `/api/inventory/${createdProduct.id}/restock`,
            { method: 'PUT', body: JSON.stringify({ quantity: initialStockQty }) },
            token,
          );
        } catch (stockError) {
          // Explicit partial failure handling as required by Section 7
          await refreshCatalog();
          flash(
            `Product "${createdProduct.name}" was created in Catalog, but initial inventory stock failed: ${stockError.message}. You can restock it from the Inventory view.`,
            'warning',
          );
          return true;
        }
      }

      await refreshCatalog();
      flash(editingId ? 'Product listing updated successfully.' : 'New product created and added to the store.');
      return true;
    } catch (error) {
      flash(error.message, 'error');
      return false;
    } finally {
      setBusy('');
    }
  }

  async function deleteProduct(product) {
    setBusy(`delete-${product.id}`);
    try {
      await api(`/api/products/${product.id}`, { method: 'DELETE' }, token);
      await refreshCatalog();
      flash(`Deleted product "${product.name}".`, 'info');
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  async function restockProduct(productId, quantity) {
    setBusy(`stock-${productId}`);
    try {
      const stock = await api(
        `/api/inventory/${productId}/restock`,
        { method: 'PUT', body: JSON.stringify({ quantity: Number(quantity) }) },
        token,
      );
      setInventory((current) => ({ ...current, [productId]: stock }));
      flash(`Restocked ${quantity} unit${Number(quantity) === 1 ? '' : 's'} into available inventory.`);
      return true;
    } catch (error) {
      flash(error.message, 'error');
      return false;
    } finally {
      setBusy('');
    }
  }

  async function transitionOrder(orderId, action) {
    setBusy(`order-${orderId}`);
    try {
      await api(`/api/orders/${orderId}/${action}`, { method: 'POST' }, token);
      await refreshAdminOrders();
      flash(action === 'ship' ? 'Order marked as shipped.' : 'Order marked as delivered.');
    } catch (error) {
      flash(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  function logout() {
    clearSession();
    setSession(null);
    setView('shop');
    flash('You have been signed out.', 'info');
  }

  return (
    <div className="app-shell">
      {/* Toast Notification Container */}
      <Toast notice={notice} onDismiss={() => setNotice(null)} />

      {/* Admin View has dedicated sidebar layout */}
      {view === 'admin' && isAdmin(session) ? (
        <AdminPage
          products={products}
          inventory={inventory}
          orders={adminOrders}
          busy={busy}
          onSaveProduct={saveProduct}
          onDeleteProduct={deleteProduct}
          onRestockProduct={restockProduct}
          onTransitionOrder={transitionOrder}
          onRefresh={async () => {
            setBusy('refresh');
            await Promise.all([refreshCatalog(), refreshAdminOrders()]);
            setBusy('');
            flash('Catalog and order data refreshed.');
          }}
          onBackToStore={() => setView('shop')}
          onLogout={logout}
          session={session}
        />
      ) : (
        /* Customer Storefront Layout */
        <>
          <Header
            session={session}
            view={view}
            itemCount={cart.itemCount}
            query={query}
            onQuery={setQuery}
            onNavigate={setView}
            onAdmin={openAdmin}
            onLogout={logout}
          />
          <main className="main-content">
            {view === 'shop' && (
              <CatalogPage
                products={visibleProducts}
                allProducts={products}
                inventory={inventory}
                categories={categories}
                category={category}
                query={query}
                loading={catalogLoading}
                busy={busy}
                onQuery={setQuery}
                onCategory={setCategory}
                onAdd={addToCart}
                onClear={() => {
                  setQuery('');
                  setCategory('All');
                }}
              />
            )}
            {view === 'auth' && (
              <AuthPage
                onSubmit={authenticate}
                busy={busy === 'auth'}
              />
            )}
            {view === 'cart' && (
              <CartPage
                cart={cart}
                busy={busy}
                onUpdate={updateCart}
                onRemove={removeFromCart}
                onCheckout={checkout}
                onShop={() => setView('shop')}
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
              />
            )}
            {view === 'orders' && (
              <OrdersPage
                orders={orders}
                busy={busy}
                onCancel={cancelOrder}
                onShop={() => setView('shop')}
              />
            )}
          </main>
          <Footer />
        </>
      )}
    </div>
  );
}
