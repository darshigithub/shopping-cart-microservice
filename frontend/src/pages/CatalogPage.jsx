import React, { useMemo, useState } from 'react';
import CategoryDiscovery from '../components/catalog/CategoryDiscovery';
import ProductCard from '../components/catalog/ProductCard';
import ProductDetailModal from '../components/catalog/ProductDetailModal';
import {
  IconArrowRight,
  IconClose,
  IconSearch,
  IconShield,
  IconSort,
  IconSparkles,
} from '../components/common/Icons';
import { Button, EmptyState, LoadingGrid } from '../components/common/Ui';

export default function CatalogPage({
  products = [],
  allProducts = [],
  inventory = {},
  categories = [],
  category = 'All',
  query = '',
  loading = false,
  busy = '',
  onQuery,
  onCategory,
  onAdd,
  onClear,
}) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sortBy, setSortBy] = useState('featured');

  // Sorted product list
  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [products, sortBy]);

  // Representative real product images for the hero collage
  const heroFeaturedProducts = useMemo(() => {
    return allProducts.slice(0, 3);
  }, [allProducts]);

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <div className="storefront-page">
      {/* Balanced 2-Column Hero */}
      <section className="store-hero">
        <div className="container hero-inner">
          {/* Left Column: Headline and CTAs */}
          <div className="hero-content">
            <span className="hero-pill">
              <IconSparkles size={14} />
              <span>Small Business Marketplace</span>
            </span>
            <h1 className="hero-title">
              Everyday essentials.<br />Better shopping.
            </h1>
            <p className="hero-desc">
              Discover quality goods for your home, work, and lifestyle. Enjoy transparent pricing, live stock availability, and dependable Cash on Delivery.
            </p>
            <div className="hero-cta-group">
              <Button
                variant="primary"
                size="lg"
                onClick={() => scrollToSection('catalog')}
                icon={IconArrowRight}
              >
                Shop now
              </Button>
              {categories.length > 1 && (
                <Button
                  variant="outline"
                  size="lg"
                  className="hero-secondary-btn"
                  onClick={() => scrollToSection('categories')}
                >
                  Explore categories
                </Button>
              )}
            </div>
          </div>

          {/* Right Column: Tasteful Real Product Collage */}
          <div className="hero-showcase" aria-hidden="true">
            {heroFeaturedProducts.length > 0 ? (
              <div className="hero-collage">
                {/* Main Card */}
                <div className="hero-card-primary">
                  <div className="hero-card-img-wrap">
                    <img
                      src={heroFeaturedProducts[0]?.imageUrl}
                      alt=""
                      className="hero-card-img"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  </div>
                  <div className="hero-card-caption">
                    <span className="hero-card-badge">
                      <IconShield size={12} />
                      <span>Handpicked quality</span>
                    </span>
                    <strong className="hero-card-name">
                      {heroFeaturedProducts[0]?.name}
                    </strong>
                  </div>
                </div>

                {/* Secondary floating cards */}
                {heroFeaturedProducts[1] && (
                  <div className="hero-card-secondary hero-card-accent-1">
                    <img
                      src={heroFeaturedProducts[1]?.imageUrl}
                      alt=""
                      className="hero-card-thumb"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <div className="hero-card-mini-info">
                      <span>{heroFeaturedProducts[1]?.category}</span>
                      <strong>{heroFeaturedProducts[1]?.name}</strong>
                    </div>
                  </div>
                )}

                {heroFeaturedProducts[2] && (
                  <div className="hero-card-secondary hero-card-accent-2">
                    <img
                      src={heroFeaturedProducts[2]?.imageUrl}
                      alt=""
                      className="hero-card-thumb"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <div className="hero-card-mini-info">
                      <span>{heroFeaturedProducts[2]?.category}</span>
                      <strong>{heroFeaturedProducts[2]?.name}</strong>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hero-card-primary" style={{ minHeight: '260px', display: 'grid', placeItems: 'center' }}>
                <span style={{ color: 'var(--color-primary-light)', fontSize: '16px', fontWeight: '600' }}>
                  Cartly Small Business Collection
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Category Discovery Section */}
      <CategoryDiscovery
        categories={categories}
        selectedCategory={category}
        allProducts={allProducts}
        onSelectCategory={onCategory}
      />

      {/* Product Catalog Section */}
      <section className="container catalog-section" id="catalog">
        <div className="catalog-header-area">
          <div>
            <span className="eyebrow">Our Products</span>
            <h2 className="section-title">Find your everyday favourites</h2>
            <p className="section-subtitle">
              Explore useful products for your home, work and daily life.
            </p>
          </div>
        </div>

        {/* Catalog Filter & Sort Bar */}
        <div className="catalog-controls-bar">
          <div className="catalog-controls-left">
            {/* Search Input */}
            <div className="search-input-wrap">
              <IconSearch className="search-icon" size={16} />
              <input
                type="text"
                className="search-input"
                value={query}
                onChange={(e) => onQuery(e.target.value)}
                placeholder="Search products or descriptions..."
                aria-label="Search catalog products"
              />
              {query && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => onQuery('')}
                  aria-label="Clear search query"
                >
                  <IconClose size={14} />
                </button>
              )}
            </div>

            {/* Sort Control */}
            <div className="sort-control-wrap">
              <label htmlFor="catalog-sort" className="sort-label">
                <IconSort size={15} />
                <span>Sort:</span>
              </label>
              <select
                id="catalog-sort"
                className="form-select sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products by"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div className="catalog-controls-right">
            <span className="catalog-result-count" aria-live="polite">
              Showing <strong>{sortedProducts.length}</strong> {sortedProducts.length === 1 ? 'product' : 'products'}
            </span>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="category-chips-bar" role="tablist" aria-label="Category filters">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              role="tab"
              aria-selected={category === cat}
              className={`category-pill ${category === cat ? 'active' : ''}`}
              onClick={() => onCategory(cat)}
            >
              {cat === 'All' ? 'All Products' : cat}
            </button>
          ))}
        </div>

        {/* Catalog Grid or Empty State */}
        {loading ? (
          <LoadingGrid count={8} />
        ) : sortedProducts.length > 0 ? (
          <div className="product-grid">
            {sortedProducts.map((product) => {
              const stock = inventory[product.id]?.availableQuantity ?? 0;
              const isBusy = busy === `add-${product.id}`;
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  stock={stock}
                  busy={isBusy}
                  onAdd={() => onAdd(product.id, 1)}
                  onViewDetails={() => setSelectedProduct(product)}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No matching products found"
            description={
              query || category !== 'All'
                ? `No products matched "${query || category}". Try adjusting your search query or reset the filters to see the full collection.`
                : 'No products are currently available in the catalog.'
            }
            action={query || category !== 'All' ? 'Reset Filters' : undefined}
            onAction={onClear}
          />
        )}
      </section>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          isOpen={Boolean(selectedProduct)}
          product={selectedProduct}
          stock={inventory[selectedProduct.id]?.availableQuantity ?? 0}
          busy={busy === `add-${selectedProduct.id}`}
          onClose={() => setSelectedProduct(null)}
          onAddWithQuantity={(productId, qty) => onAdd(productId, qty)}
        />
      )}
    </div>
  );
}
