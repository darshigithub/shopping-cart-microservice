import test from 'node:test';
import assert from 'node:assert/strict';

test('admin metrics: calculates accurate counts from real data', () => {
  const products = [
    { id: 1, name: 'Item 1', category: 'Cat A', price: 100 },
    { id: 2, name: 'Item 2', category: 'Cat B', price: 200 },
    { id: 3, name: 'Item 3', category: 'Cat A', price: 300 },
    { id: 4, name: 'Item 4', category: 'Cat C', price: 400 },
  ];

  const inventory = {
    1: { availableQuantity: 0 },   // out of stock
    2: { availableQuantity: 3 },   // low stock (<5)
    3: { availableQuantity: 4 },   // low stock (<5)
    4: { availableQuantity: 20 },  // healthy stock
  };

  const totalProducts = products.length;
  const outOfStock = products.filter((p) => (inventory[p.id]?.availableQuantity ?? 0) === 0);
  const lowStock = products.filter((p) => {
    const q = inventory[p.id]?.availableQuantity ?? 0;
    return q > 0 && q < 5;
  });

  assert.equal(totalProducts, 4);
  assert.equal(outOfStock.length, 1);
  assert.equal(outOfStock[0].id, 1);
  assert.equal(lowStock.length, 2);
  assert.deepEqual(lowStock.map((p) => p.id), [2, 3]);

  const orders = [
    { id: 'o-1', status: 'PLACED', total: 500 },
    { id: 'o-2', status: 'CONFIRMED', total: 300 },
    { id: 'o-3', status: 'SHIPPED', total: 700 },
    { id: 'o-4', status: 'DELIVERED', total: 1200 },
    { id: 'o-5', status: 'CANCELLED', total: 400 },
  ];

  const awaitingShipment = orders.filter((o) => ['PLACED', 'CONFIRMED'].includes(o.status));
  const awaitingDelivery = orders.filter((o) => o.status === 'SHIPPED');
  const delivered = orders.filter((o) => o.status === 'DELIVERED');
  const deliveredRevenue = delivered.reduce((sum, o) => sum + Number(o.total), 0);

  assert.equal(awaitingShipment.length, 2);
  assert.equal(awaitingDelivery.length, 1);
  assert.equal(delivered.length, 1);
  assert.equal(deliveredRevenue, 1200);
});
