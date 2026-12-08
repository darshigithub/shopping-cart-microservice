import React, { useEffect, useState } from 'react';
import { Button, FormField, Modal } from '../common/Ui';

const blankProduct = {
  name: '',
  category: '',
  description: '',
  price: '',
  imageUrl: '',
  initialStock: '0',
};

export default function ProductFormModal({
  isOpen = false,
  editing = null,
  busy = false,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(blankProduct);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name || '',
        category: editing.category || '',
        description: editing.description || '',
        price: String(editing.price || ''),
        imageUrl: editing.imageUrl || '',
        initialStock: '0',
      });
      setImageError(false);
    } else {
      setForm(blankProduct);
      setImageError(false);
    }
    setErrors({});
  }, [editing, isOpen]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((curr) => ({ ...curr, [name]: value }));
    if (name === 'imageUrl') {
      setImageError(false);
    }
    if (errors[name]) {
      setErrors((curr) => ({ ...curr, [name]: '' }));
    }
  }

  function validate() {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'Product name is required.';
    } else if (form.name.trim().length > 160) {
      newErrors.name = 'Product name cannot exceed 160 characters.';
    }

    if (!form.category.trim()) {
      newErrors.category = 'Category is required.';
    } else if (form.category.trim().length > 80) {
      newErrors.category = 'Category cannot exceed 80 characters.';
    }

    const priceNum = Number(form.price);
    if (!form.price || isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = 'Please enter a valid positive decimal price.';
    }

    if (!form.description.trim()) {
      newErrors.description = 'Description is required.';
    } else if (form.description.trim().length > 2000) {
      newErrors.description = 'Description cannot exceed 2,000 characters.';
    }

    if (!form.imageUrl.trim()) {
      newErrors.imageUrl = 'Image URL is required.';
    } else {
      try {
        const parsed = new URL(form.imageUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          newErrors.imageUrl = 'Please provide a valid http or https image URL.';
        }
      } catch {
        newErrors.imageUrl = 'Please enter a valid absolute URL (e.g., https://example.com/item.jpg).';
      }
    }

    if (!editing) {
      const stockNum = Number(form.initialStock);
      if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
        newErrors.initialStock = 'Initial stock must be a non-negative whole number.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const success = await onSave(form, editing?.id);
    if (success) {
      onClose();
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editing ? `Edit: ${editing.name}` : 'Add New Product'}
      description={
        editing
          ? 'Update product details in the Catalog Service.'
          : 'Creates product metadata in Catalog and initializes stock in Inventory.'
      }
      maxWidth="600px"
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Product Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="e.g. Organic Roast Coffee Beans"
          maxLength={160}
          required
          error={errors.name}
          hint={`${form.name.length}/160 characters`}
        />

        <div className="form-row">
          <FormField
            label="Category"
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="Beverages"
            maxLength={80}
            required
            error={errors.category}
          />

          <FormField
            label="Price (INR ₹)"
            name="price"
            type="number"
            step="0.01"
            min="0.01"
            value={form.price}
            onChange={handleChange}
            placeholder="499.00"
            required
            error={errors.price}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="product-description">
            <span>Description</span>
            <span className="required-indicator">*</span>
          </label>
          <textarea
            id="product-description"
            name="description"
            rows={4}
            className="form-textarea"
            value={form.description}
            onChange={handleChange}
            placeholder="Detailed description of features, materials, origin, or usage..."
            maxLength={2000}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
            {errors.description ? (
              <span className="form-error">{errors.description}</span>
            ) : (
              <span className="form-hint">Shown in catalog and product detail modal.</span>
            )}
            <span className="form-hint">{form.description.length}/2000</span>
          </div>
        </div>

        <FormField
          label="Product Image URL"
          name="imageUrl"
          type="url"
          value={form.imageUrl}
          onChange={handleChange}
          placeholder="https://images.unsplash.com/photo-..."
          required
          error={errors.imageUrl}
          hint="Must be an absolute URL accessible via HTTP/HTTPS."
        />

        {/* Live Image Preview */}
        {form.imageUrl && (
          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-secondary)' }}>
              Image Preview:
            </span>
            <div className="image-preview-box">
              {imageError ? (
                <span className="image-preview-placeholder" style={{ color: 'var(--color-error)' }}>
                  Failed to load image from URL. Fallback initial will be displayed.
                </span>
              ) : (
                <img
                  src={form.imageUrl}
                  alt="Preview"
                  onError={() => setImageError(true)}
                  onLoad={() => setImageError(false)}
                />
              )}
            </div>
          </div>
        )}

        {!editing && (
          <FormField
            label="Initial Stock Quantity"
            name="initialStock"
            type="number"
            min="0"
            step="1"
            value={form.initialStock}
            onChange={handleChange}
            placeholder="0"
            error={errors.initialStock}
            hint="Units immediately added to the Inventory Service upon creation."
          />
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={busy} disabled={busy}>
            {editing ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
