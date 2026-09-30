import { useEffect, useState } from 'react';
import { FormField } from '../common/Ui';

const blankProduct = { name: '', category: '', description: '', price: '', imageUrl: '', initialStock: 0 };

export default function ProductForm({ editing, busy, onCancel, onSave }) {
  const [form, setForm] = useState(blankProduct);
  useEffect(() => {
    setForm(editing ? { ...editing, price: String(editing.price), initialStock: 0 } : blankProduct);
  }, [editing]);
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  return (
    <form className="panel product-form" onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
      <div className="panel-head"><div><span className="eyebrow">{editing ? 'Edit listing' : 'New listing'}</span><h2>{editing ? editing.name : 'Add a product'}</h2></div>{editing && <button type="button" onClick={onCancel}>Cancel edit</button>}</div>
      <FormField label="Product name" name="name" value={form.name} onChange={change} placeholder="e.g. Wireless headphones" required />
      <div className="form-row"><FormField label="Category" name="category" value={form.category} onChange={change} placeholder="Electronics" required /><FormField label="Price (INR)" name="price" value={form.price} onChange={change} type="number" min="0.01" step="0.01" placeholder="2499.00" required /></div>
      <label className="field"><span>Description</span><textarea name="description" value={form.description} onChange={change} placeholder="Explain what makes this product useful..." rows="4" required /></label>
      <FormField label="Image URL" name="imageUrl" value={form.imageUrl} onChange={change} type="url" placeholder="https://example.com/product.jpg" required />
      {!editing && <FormField label="Initial stock" name="initialStock" value={form.initialStock} onChange={change} type="number" min="0" step="1" placeholder="0" />}
      <button className="button-primary full-width" disabled={busy}>{busy ? 'Saving product...' : editing ? 'Save changes' : 'Create product'}</button>
      <p className="form-note">{editing ? 'Catalog changes appear in the storefront immediately.' : 'Initial stock is sent to the Inventory service after the Catalog service creates the product.'}</p>
    </form>
  );
}
