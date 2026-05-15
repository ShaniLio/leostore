import { useEffect, useState } from 'react';
import { customersAPI } from '../api';
import toast from 'react-hot-toast';

const COLORS = ['#4F46E5','#10B981','#F59E0B','#EF4444','#3B82F6','#8B5CF6','#EC4899','#14B8A6'];

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', city: '', country: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { const r = await customersAPI.getAll(); setCustomers([...r.data].reverse()); }
    catch { toast.error('Failed to load customers'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm({ firstName: '', lastName: '', email: '', phone: '', city: '', country: '' }); setModal(true); };
  const openEdit = (c) => { setEditing(c); setForm({ firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone || '', city: c.city || '', country: c.country || '' }); setModal(true); };

  const save = async () => {
    if (!form.firstName || !form.lastName || !form.email) { toast.error('Fill required fields'); return; }
    setSaving(true);
    try {
      if (editing) {
        const r = await customersAPI.update(editing.id, form);
        setCustomers(prev => prev.map(c => c.id === editing.id ? { ...c, ...r.data } : c));
        toast.success('Customer updated!');
      } else {
        const r = await customersAPI.create(form);
        setCustomers(prev => [{ ...r.data, totalOrders: 0, totalSpent: 0 }, ...prev]);
        toast.success('Customer added!');
      }
      setModal(false);
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    try { await customersAPI.delete(deleteId); setCustomers(prev => prev.filter(c => c.id !== deleteId)); toast.success('Deleted!'); setDeleteModal(false); }
    catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="card-title">All Customers ({customers.length})</div>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Customer
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>City</th><th>Orders</th><th>Total Spent</th><th>Actions</th></tr></thead>
          <tbody>
            {customers.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No customers yet</td></tr>}
            {customers.map((c, i) => {
              const initials = ((c.firstName || '?').charAt(0) + (c.lastName || '').charAt(0)).toUpperCase();
              return (
                <tr key={c.id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="cust-avatar" style={{ background: COLORS[i % COLORS.length] }}>{initials}</div>
                    <div><div style={{ fontWeight: 600, fontSize: 13 }}>{c.firstName} {c.lastName}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>#{c.id?.slice(0, 8)}</div></div>
                  </div></td>
                  <td style={{ color: 'var(--info)', fontSize: 13 }}>{c.email}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{c.phone || '—'}</td>
                  <td>{c.city || '—'}</td>
                  <td style={{ fontWeight: 600 }}>{c.totalOrders || 0}</td>
                  <td style={{ fontWeight: 700 }}>${(c.totalSpent || 0).toFixed(2)}</td>
                  <td><div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn-icon" onClick={() => openEdit(c)}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button className="btn-icon danger" onClick={() => { setDeleteId(c.id); setDeleteModal(true); }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                    </button>
                  </div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Customer' : 'Add Customer'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div><label className="form-label">First Name *</label><input className="form-input" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} placeholder="First name" /></div>
              <div><label className="form-label">Last Name *</label><input className="form-input" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} placeholder="Last name" /></div>
              <div><label className="form-label">Email *</label><input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" /></div>
              <div><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 (555) 000-0000" /></div>
              <div><label className="form-label">City</label><input className="form-input" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="City" /></div>
              <div><label className="form-label">Country</label><input className="form-input" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} placeholder="Country" /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Customer'}</button>
            </div>
          </div>
        </div>
      )}

      {deleteModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteModal(false)}>
          <div className="modal delete-modal">
            <div className="delete-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg></div>
            <div className="modal-title" style={{ marginBottom: 8 }}>Delete Customer?</div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>This action cannot be undone.</p>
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
