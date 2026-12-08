import test from 'node:test';
import assert from 'node:assert/strict';

test('catalog sorting: sorts by price asc, price desc, and name asc', () => {
  const products = [
    { id: 1, name: 'Zebra Lamp', price: 1500 },
    { id: 2, name: 'Apple Phone', price: 50000 },
    { id: 3, name: 'Cotton Shirt', price: 800 },
  ];

  // Price Ascending
  const priceAsc = [...products].sort((a, b) => Number(a.price) - Number(b.price));
  assert.equal(priceAsc[0].id, 3);
  assert.equal(priceAsc[1].id, 1);
  assert.equal(priceAsc[2].id, 2);

  // Price Descending
  const priceDesc = [...products].sort((a, b) => Number(b.price) - Number(a.price));
  assert.equal(priceDesc[0].id, 2);
  assert.equal(priceDesc[1].id, 1);
  assert.equal(priceDesc[2].id, 3);

  // Name Ascending
  const nameAsc = [...products].sort((a, b) => a.name.localeCompare(b.name));
  assert.equal(nameAsc[0].name, 'Apple Phone');
  assert.equal(nameAsc[1].name, 'Cotton Shirt');
  assert.equal(nameAsc[2].name, 'Zebra Lamp');
});

test('category discovery: builds category metadata and counts from product list', () => {
  const allProducts = [
    { id: 1, name: 'iPhone', category: 'Mobiles', imageUrl: 'https://img.com/iphone.jpg' },
    { id: 2, name: 'Galaxy', category: 'Mobiles', imageUrl: 'https://img.com/galaxy.jpg' },
    { id: 3, name: 'MacBook', category: 'Laptops', imageUrl: 'https://img.com/mac.jpg' },
    { id: 4, name: 'Headphones', category: 'Audio', imageUrl: 'https://img.com/audio.jpg' },
  ];

  const categories = ['All', 'Audio', 'Laptops', 'Mobiles'];

  const tiles = categories.map((cat) => {
    if (cat === 'All') {
      return {
        id: 'All',
        name: 'All Products',
        count: allProducts.length,
        image: allProducts[0]?.imageUrl,
      };
    }
    const matching = allProducts.filter((p) => p.category === cat);
    return {
      id: cat,
      name: cat,
      count: matching.length,
      image: matching[0]?.imageUrl,
    };
  });

  assert.equal(tiles.length, 4);
  assert.equal(tiles[0].count, 4); // All Products
  assert.equal(tiles[1].count, 1); // Audio
  assert.equal(tiles[2].count, 1); // Laptops
  assert.equal(tiles[3].count, 2); // Mobiles
  assert.equal(tiles[3].image, 'https://img.com/iphone.jpg');
});
