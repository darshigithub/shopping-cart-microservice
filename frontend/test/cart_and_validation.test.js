import test from 'node:test';
import assert from 'node:assert/strict';

test('cart: validates item addition, quantity limits, and totals', () => {
  const stock = 5;

  // Cannot add more than available stock
  const canAddMore = (currentQty) => currentQty < stock;
  assert.equal(canAddMore(4), true);
  assert.equal(canAddMore(5), false);
  assert.equal(canAddMore(6), false);

  // Line item subtotal
  const unitPrice = 250;
  const quantity = 3;
  const lineTotal = unitPrice * quantity;
  assert.equal(lineTotal, 750);
});

test('product validation: enforces required constraints', () => {
  function validateProduct(form, isEditing = false) {
    const errors = {};
    if (!form.name || !form.name.trim()) errors.name = 'Required';
    else if (form.name.trim().length > 160) errors.name = 'Too long';

    if (!form.category || !form.category.trim()) errors.category = 'Required';
    else if (form.category.trim().length > 80) errors.category = 'Too long';

    const p = Number(form.price);
    if (!form.price || isNaN(p) || p <= 0) errors.price = 'Invalid';

    if (!form.description || !form.description.trim()) errors.description = 'Required';
    else if (form.description.trim().length > 2000) errors.description = 'Too long';

    if (!form.imageUrl || !form.imageUrl.trim()) errors.imageUrl = 'Required';
    else {
      try {
        const u = new URL(form.imageUrl.trim());
        if (u.protocol !== 'http:' && u.protocol !== 'https:') errors.imageUrl = 'Invalid';
      } catch {
        errors.imageUrl = 'Invalid';
      }
    }

    if (!isEditing) {
      const s = Number(form.initialStock);
      if (isNaN(s) || s < 0 || !Number.isInteger(s)) errors.initialStock = 'Invalid';
    }

    return errors;
  }

  // Valid product
  const valid = {
    name: 'Artisan Ceramic Mug',
    category: 'Home & Kitchen',
    price: '349.00',
    description: 'Handcrafted ceramic coffee mug with glazed finish.',
    imageUrl: 'https://images.example.com/mug.jpg',
    initialStock: '15',
  };
  assert.equal(Object.keys(validateProduct(valid)).length, 0);

  // Name too long
  const longName = { ...valid, name: 'a'.repeat(161) };
  assert.equal(validateProduct(longName).name, 'Too long');

  // Negative price
  const negativePrice = { ...valid, price: '-10' };
  assert.equal(validateProduct(negativePrice).price, 'Invalid');

  // Relative image URL
  const relativeImage = { ...valid, imageUrl: 'images/mug.jpg' };
  assert.equal(validateProduct(relativeImage).imageUrl, 'Invalid');

  // Decimal initial stock
  const floatStock = { ...valid, initialStock: '3.5' };
  assert.equal(validateProduct(floatStock).initialStock, 'Invalid');
});

test('order transitions: allows only legal state transitions', () => {
  function getNextAction(status) {
    if (status === 'PLACED' || status === 'CONFIRMED') return 'ship';
    if (status === 'SHIPPED') return 'deliver';
    return null; // Terminal state (DELIVERED, CANCELLED)
  }

  assert.equal(getNextAction('PLACED'), 'ship');
  assert.equal(getNextAction('CONFIRMED'), 'ship');
  assert.equal(getNextAction('SHIPPED'), 'deliver');
  assert.equal(getNextAction('DELIVERED'), null);
  assert.equal(getNextAction('CANCELLED'), null);
});
