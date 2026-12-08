import React, { useMemo, useState } from 'react';
import { money } from '../../utils/formatters';
import {
  IconClose,
  IconEdit,
  IconPlus,
  IconSearch,
  IconTrash,
} from '../common/Icons';
import {
  Button,
  ConfirmationDialog,
  EmptyState,
  PageHeading,
  StockBadge,
} from '../common/Ui';
import ProductFormModal from './ProductFormModal';

export default function AdminProducts({
  products = [],
  inventory = {},
  busy = '',
  onSaveProduct,
  onDeleteProduct,
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(products.map((p) => p.category))).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchSearch =
        !q ||
        [p.name, p.category, p.description].some((field) =>
          field?.toLowerCase().includes(q),
        );
      return matchCat && matchSearch;
    });
  }, [products, search, selectedCategory]);

  function handleOpenCreate() {
    setEditingProduct(null);
    setIsModalOpen(true);
  }

  function handleOpenEdit(product) {
    setEditingProduct(product);
    setIsModalOpen(true);
  }

  function handleConfirmDelete() {
    if (deletingProduct) {
      onDeleteProduct(deletingProduct);
      setDeletingProduct(null);
    }
  }

  return (
    <div className="admin-products-view">
      <PageHeading
        eyebrow="Catalog Service"
        title="Product Management"
        description="Add new merchandise, modify descriptions, adjust prices, or remove products from the storefront."
        actions={
          <Button variant="primary" icon={IconPlus} onClick={handleOpenCreate}>
            Add Product
          </Button>
        }
      />

      <div className="data-table-container">
        {/* Table Toolbar */}
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrap" style={{ maxWidth: '320px' }}>
              <IconSearch className="search-icon" size={16} />
              <input
                type="text"
                className="search-input"
                placeholder="Search products by title or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <IconClose size={14} />
                </button>
              )}
            </div>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: '160px', height: '42px' }}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="table-toolbar-right">
            <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              Showing <strong>{filteredProducts.length}</strong> of {products.length} products
            </span>
          </div>
        </div>

        {/* Data Table */}
        {filteredProducts.length === 0 ? (
          <EmptyState
            title="No products found"
            description={
              search || selectedCategory !== 'All'
                ? 'Try adjusting your search query or category filter.'
                : 'Your catalog currently has no products. Click Add Product to create your first listing.'
            }
            action={search || selectedCategory !== 'All' ? 'Reset Filters' : 'Add First Product'}
            onAction={
              search || selectedCategory !== 'All'
                ? () => { setSearch(''); setSelectedCategory('All'); }
                : handleOpenCreate
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock Availability</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const stock = inventory[product.id]?.availableQuantity ?? 0;
                  const isDeleting = busy === `delete-${product.id}`;

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="cell-product">
                          <div className="cell-product-thumb">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt=""
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              />
                            ) : (
                              product.name?.charAt(0) || 'C'
                            )}
                          </div>
                          <div>
                            <div className="cell-product-name">{product.name}</div>
                            <small style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>
                              ID: #{product.id}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="user-role-badge">{product.category}</span>
                      </td>
                      <td>
                        <span className="cell-price">{money.format(product.price)}</span>
                      </td>
                      <td>
                        <StockBadge quantity={stock} />
                      </td>
                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={IconEdit}
                            onClick={() => handleOpenEdit(product)}
                            title="Edit product"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger-outline"
                            size="sm"
                            icon={IconTrash}
                            disabled={isDeleting}
                            loading={isDeleting}
                            onClick={() => setDeletingProduct(product)}
                            title="Delete product"
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        isOpen={isModalOpen}
        editing={editingProduct}
        busy={busy === 'product-save'}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={onSaveProduct}
      />

      {/* Confirmation Dialog for Deletion */}
      <ConfirmationDialog
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
        title="Delete this product?"
        message={`Are you sure you want to delete "${deletingProduct?.name}"? This removes the listing from Catalog Service. Existing order histories will preserve historical snapshot details.`}
        confirmLabel="Delete Product"
        cancelLabel="Keep Listing"
        confirmVariant="danger"
        loading={busy === `delete-${deletingProduct?.id}`}
      />
    </div>
  );
}
