import { useEffect, useState } from 'react';
import { productsAPI } from '../api';
import toast from 'react-hot-toast';
import api from '../api';

const CATEGORIES = ['Electronics', 'Clothing', 'Shoes', 'Accessories', 'Books', 'Sports', 'Home & Garden', 'Other'];

function statusBadge(stock) {
  if (stock === 0) return ['badge-danger', 'Out of Stock'];
  if (stock <= 10) return ['badge-warning', 'Low Stock'];
  return ['badge-success', 'In Stock'];
}

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [modal, setModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', sku: '', category: '', price: '', stock: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const r = await productsAPI.getAll();
      setProducts([...r.data].reverse());
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let data = products;
    if (activeCategory !== 'All') data = data.filter(p => p.category === activeCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    setFiltered(data);
  }, [products, activeCategory, search]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', sku: '', category: '', price: '', stock: '', description: '' });
    setModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, sku: p.sku, category: p.category, price: p.price, stock: p.stock, description: p.description || '' });
    setModal(true);
  };

  const save = async () => {
    if (!form.name || !form.category || form.price === '' || form.stock === '') {
      toast.error('Please fill all required fields'); return;
    }
    setSaving(true);
    try {
      if (editing) {
        const r = await productsAPI.update(editing.id, { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) });
        setProducts(prev => prev.map(p => p.id === editing.id ? r.data : p));
        toast.success('Product updated!');
        const s1 = await api.get('/settings').then(s => s.data).catch(() => ({}));
        if (s1.toggles?.updates !== false) {
          toast('⚙️ System: Inventory updated', { duration: 3000 });
        }
      } else {
        const r = await productsAPI.create({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock) });
        setProducts(prev => [r.data, ...prev]);
        toast.success('Product added!');
        const s2 = await api.get('/settings').then(s => s.data).catch(() => ({}));
        if (s2.toggles?.updates !== false) {
          toast('⚙️ System: New product added', { duration: 3000 });
        }
      }
      setModal(false);
    } catch (e) { toast.error(e.response?.data?.message || 'Error saving product'); }
    finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    try {
      await productsAPI.delete(deleteId);
      setProducts(prev => prev.filter(p => p.id !== deleteId));
      toast.success('Product deleted');
      const s3 = await api.get('/settings').then(s => s.data).catch(() => ({}));
      if (s3.toggles?.updates !== false) {
        toast('⚙️ System: Product deleted', { duration: 3000 });
      }
      setDeleteModal(false);
    } catch { toast.error('Failed to delete'); }
  };

  const exportCSV = () => {
    const rows = [['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status'], ...products.map(p => {
      const [, status] = statusBadge(p.stock);
      return [p.name, p.sku, p.category, `$${p.price}`, p.stock, status];
    })];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = `inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast.success('Exported!');
  };

  const categories = ['All', ...new Set(products.map(p => p.category))];

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-box" style={{ width: 210 }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." />
            </div>
            {categories.map(c => (
              <button key={c} className={`cat-pill ${activeCategory === c ? 'active' : ''}`} onClick={() => setActiveCategory(c)}>{c}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={exportCSV}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
              Export
            </button>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              Add Product
            </button>
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No products found</td></tr>
            )}
            {filtered.map(p => {
              const [cls, label] = statusBadge(p.stock);
              return (
                <tr key={p.id}>
                  <td><div className="product-info"><div className="product-avatar">{p.name.charAt(0)}</div><div><div className="product-name">{p.name}</div><div className="product-sku">{p.description}</div></div></div></td>
                  <td><span className="product-sku">{p.sku}</span></td>
                  <td><span className="badge badge-purple">{p.category}</span></td>
                  <td style={{ fontWeight: 700 }}>${p.price.toFixed(2)}</td>
                  <td><span style={{ fontWeight: 600 }}>{p.stock}</span> <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>units</span></td>
                  <td><span className={`badge ${cls}`}>{label}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn-icon" onClick={() => openEdit(p)} title="Edit">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      </button>
                      <button className="btn-icon danger" onClick={() => { setDeleteId(p.id); setDeleteModal(true); }} title="Delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Product' : 'Add New Product'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div className="full"><label className="form-label">Product Name *</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Nike Air Max" /></div>
              <div><label className="form-label">Category *</label>
                <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="form-label">SKU</label><input className="form-input" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} placeholder="Auto-generated" /></div>
              <div><label className="form-label">Price ($) *</label><input className="form-input" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00" min="0" step="0.01" /></div>
              <div><label className="form-label">Stock Quantity *</label><input className="form-input" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="0" min="0" /></div>
              <div className="full"><label className="form-label">Description</label><textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Product description..." /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteModal(false)}>
          <div className="modal delete-modal">
            <div className="delete-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg></div>
            <div className="modal-title" style={{ marginBottom: 8 }}>Confirm Delete</div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>Are you sure you want to delete this product? This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
