import { useEffect, useState } from 'react';
import { ordersAPI, customersAPI, productsAPI } from '../api';
import toast from 'react-hot-toast';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered'];

function statusBadge(s) {
  return s === 'Delivered' ? 'badge-success' : s === 'Shipped' ? 'badge-info' : s === 'Processing' ? 'badge-warning' : 'badge-gray';
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ customerId: '', productId: '', quantity: 1, status: 'Pending', date: new Date().toISOString().slice(0, 10) });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [oRes, cRes, pRes] = await Promise.all([ordersAPI.getAll(), customersAPI.getAll(), productsAPI.getAll()]);
      setOrders([...oRes.data].reverse());
      setCustomers(cRes.data);
      setProducts(pRes.data);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const selectedProduct = products.find(p => p.id === form.productId);
  const computedTotal = selectedProduct ? (selectedProduct.price * (parseInt(form.quantity) || 0)).toFixed(2) : '0.00';

  const saveOrder = async () => {
    if (!form.customerId || !form.productId || !form.quantity) { toast.error('Please fill all required fields'); return; }
    setSaving(true);
    try {
      const r = await ordersAPI.create({ ...form, quantity: parseInt(form.quantity) });
      const c = customers.find(c => c.id === form.customerId);
      const p = products.find(p => p.id === form.productId);
      setOrders(prev => [{ ...r.data, customer: c, product: p }, ...prev]);
      setProducts(prev => prev.map(p => p.id === form.productId ? { ...p, stock: p.stock - parseInt(form.quantity) } : p));
      toast.success('Order placed!');
      setModal(false);
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to place order'); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await ordersAPI.updateStatus(id, status);
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
      toast.success('Status updated!');
    } catch { toast.error('Failed to update status'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div className="filter-tabs">
            {['all', ...STATUSES].map(s => (
              <button key={s} className={`filter-tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
                {s === 'all' ? 'All Orders' : s}
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => { setForm({ customerId: '', productId: '', quantity: 1, status: 'Pending', date: new Date().toISOString().slice(0, 10) }); setModal(true); }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            New Order
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Order ID</th><th>Customer</th><th>Product</th><th>Qty</th><th>Total</th><th>Date</th><th>Status</th><th>Update</th></tr></thead>
          <tbody>
            {filteredOrders.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No orders found</td></tr>}
            {filteredOrders.map(o => (
              <tr key={o.id}>
                <td><span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary)', fontSize: 12 }}>{o.id}</span></td>
                <td style={{ fontWeight: 500 }}>{o.customer?.firstName || '—'} {o.customer?.lastName || ''}</td>
                <td>{o.product?.name || '—'}</td>
                <td style={{ fontWeight: 600 }}>{o.quantity}</td>
                <td style={{ fontWeight: 700 }}>${o.total?.toFixed(2)}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{o.date}</td>
                <td><span className={`badge ${statusBadge(o.status)}`}>{o.status}</span></td>
                <td>
                  <select className="form-select" style={{ width: 'auto', padding: '5px 26px 5px 8px', fontSize: 12, borderRadius: 7 }}
                    value={o.status} onChange={e => updateStatus(o.id, e.target.value)}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">New Order</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div><label className="form-label">Customer *</label>
                <select className="form-select" value={form.customerId} onChange={e => setForm({ ...form, customerId: e.target.value })}>
                  <option value="">Select customer</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                </select>
              </div>
              <div><label className="form-label">Product *</label>
                <select className="form-select" value={form.productId} onChange={e => setForm({ ...form, productId: e.target.value })}>
                  <option value="">Select product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                </select>
              </div>
              <div><label className="form-label">Quantity *</label><input className="form-input" type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} /></div>
              <div><label className="form-label">Total (auto)</label><input className="form-input" readOnly value={`$${computedTotal}`} /></div>
              <div><label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div><label className="form-label">Date</label><input className="form-input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveOrder} disabled={saving}>{saving ? 'Placing...' : 'Place Order'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
