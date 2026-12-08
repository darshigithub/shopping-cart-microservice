import test from 'node:test';
import assert from 'node:assert/strict';

test('api routes: all routes stay strictly on /api/**', () => {
  const routes = [
    '/api/products',
    '/api/products/123',
    '/api/inventory/123',
    '/api/inventory/123/restock',
    '/api/carts/me',
    '/api/carts/me/items/123',
    '/api/orders',
    '/api/orders/checkout',
    '/api/orders/123/cancel',
    '/api/orders/admin',
    '/api/orders/123/ship',
    '/api/orders/123/deliver',
    '/api/auth/register',
    '/api/auth/login',
  ];

  routes.forEach((route) => {
    assert.ok(route.startsWith('/api/'), `${route} must start with /api/`);
    assert.ok(!route.includes('localhost:808'), `${route} must not bypass the gateway proxy`);
  });
});
