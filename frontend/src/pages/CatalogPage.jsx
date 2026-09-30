import ProductCard from '../components/catalog/ProductCard';
import { EmptyState, LoadingGrid, PageHeading } from '../components/common/Ui';

export default function CatalogPage({ products, allProducts, inventory, categories, category, query, loading, busy, onQuery, onCategory, onAdd, onClear }) {
  const available = Object.values(inventory).reduce((total, stock) => total + (stock.availableQuantity || 0), 0);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Fresh picks for your everyday</span>
          <h1>Everything you need.<br /><em>Nothing you don't.</em></h1>
          <p>Explore a thoughtfully curated catalog with clear prices, live availability, and a checkout that stays out of your way.</p>
          <div className="hero-actions">
            <a className="button-primary" href="#catalog">Browse products</a>
            <span><b>{allProducts.length}</b> products across <b>{Math.max(0, categories.length - 1)}</b> categories</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-card art-card-main"><span>CURATED</span><b>Simple finds.<br />Better days.</b><small>{available} units ready to shop</small></div>
          <div className="art-orbit orbit-one">NEW</div><div className="art-orbit orbit-two">24/7</div>
        </div>
      </section>
      <section className="catalog section-wrap" id="catalog">
        <PageHeading eyebrow="Our collection" title="Find your next favorite" description="Search by name or browse a category. Stock levels update as orders are placed." />
        <div className="catalog-tools">
          <label className="search-box"><span aria-hidden="true">Search</span><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Search products, categories..." /></label>
          <div className="category-list" aria-label="Product categories">
            {categories.map((item) => <button type="button" key={item} className={category === item ? 'active' : ''} onClick={() => onCategory(item)}>{item}</button>)}
          </div>
        </div>
        {loading ? <LoadingGrid /> : products.length ? (
          <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} stock={inventory[product.id]?.availableQuantity ?? 0} busy={busy === `add-${product.id}`} onAdd={() => onAdd(product.id)} />)}</div>
        ) : <EmptyState title="No products found" description="Try a different search or clear the current filters." action="Clear filters" onAction={onClear} />}
      </section>
    </>
  );
}
