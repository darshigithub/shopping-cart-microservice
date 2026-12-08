import React from 'react';
import { IconArrowRight, IconGrid } from '../common/Icons';

export default function CategoryDiscovery({
  categories = [],
  selectedCategory = 'All',
  allProducts = [],
  onSelectCategory,
}) {
  if (categories.length <= 1) return null;

  // Build category metadata from actual products
  const categoryTiles = categories.map((cat) => {
    if (cat === 'All') {
      return {
        id: 'All',
        name: 'All Products',
        count: allProducts.length,
        image: allProducts[0]?.imageUrl || null,
        isAll: true,
      };
    }
    const matchingProducts = allProducts.filter((p) => p.category === cat);
    return {
      id: cat,
      name: cat,
      count: matchingProducts.length,
      image: matchingProducts[0]?.imageUrl || null,
      isAll: false,
    };
  });

  function handleCategoryClick(catId) {
    onSelectCategory(catId);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <section className="container category-discovery-section" id="categories">
      <div className="section-header-row">
        <div>
          <span className="eyebrow">Browse Collections</span>
          <h2 className="section-title">Shop by category</h2>
          <p className="section-subtitle">
            Explore quality merchandise curated by department.
          </p>
        </div>
        {selectedCategory !== 'All' && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => handleCategoryClick('All')}
          >
            Show All Products
          </button>
        )}
      </div>

      <div className="category-tiles-grid" role="list" aria-label="Product categories">
        {categoryTiles.map((tile) => {
          const isActive = selectedCategory === tile.id;
          return (
            <article
              key={tile.id}
              role="listitem"
              className={`category-tile ${isActive ? 'active' : ''}`}
              onClick={() => handleCategoryClick(tile.id)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCategoryClick(tile.id);
                }
              }}
              aria-label={`${tile.name}, ${tile.count} items`}
            >
              <div className="category-tile-media">
                {tile.image ? (
                  <img
                    src={tile.image}
                    alt=""
                    loading="lazy"
                    className="category-tile-img"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                ) : (
                  <div className="category-tile-fallback">
                    <IconGrid size={24} />
                  </div>
                )}
                <div className="category-tile-overlay" />
              </div>

              <div className="category-tile-content">
                <h3 className="category-tile-title">{tile.name}</h3>
                <span className="category-tile-count">
                  {tile.count} {tile.count === 1 ? 'item' : 'items'}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
