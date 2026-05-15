import { useState, useEffect } from 'react';
import { authAPI } from '../api';
import api from '../api';
import toast from 'react-hot-toast';
import { useAuth } from '../AuthContext';

export default function Settings() {
  const { user } = useAuth();
  const [store, setStore] = useState({ name: 'Leo Store', email: 'leostore@gmail.com', phone: '+1 (555) 000-1234', currency: 'USD ($)', address: '123 Business Ave, Pakistan' });
  const [pass, setPass] = useState({ current: '', new: '', confirm: '' });
  const [savingStore, setSavingStore] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
const [toggles, setToggles] = useState({ lowStock: true, newOrder: true, updates: true });

  // const saveStore = async () => {
  //   setSavingStore(true);
  //   await new Promise(r => setTimeout(r, 600));
  //   setSavingStore(false);
  //   toast.success('Store settings saved!');
  // };

  useEffect(() => {
  api.get('/settings').then(r => setStore(r.data)).catch(() => {});
}, []);

const saveStore = async () => {
  setSavingStore(true);
  try {
    await api.put('/settings', store);
    toast.success('Store settings saved!');
  } catch (e) {
    toast.error('Failed to save settings');
  } finally {
    setSavingStore(false);
  }
  window.dispatchEvent(new Event('store-updated'));
};

// // saveStore function replace karo
// const saveStore = async () => {
//   setSavingStore(true);
//   try {
//     await authAPI.put('/settings', store);
//     toast.success('Store settings saved!');
//   } catch (e) {
//     toast.error('Failed to save settings');
//   } finally {
//     setSavingStore(false);
//   }
// };

  const savePassword = async () => {
    if (!pass.current || !pass.new) { toast.error('Fill all fields'); return; }
    if (pass.new !== pass.confirm) { toast.error('Passwords do not match'); return; }
    if (pass.new.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSavingPass(true);
    try {
      await authAPI.changePassword({ currentPassword: pass.current, newPassword: pass.new });
      toast.success('Password updated!');
      setPass({ current: '', new: '', confirm: '' });
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to update password'); }
    finally { setSavingPass(false); }
  };

  return (
    <div>
      <div className="settings-section">
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Store Information</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>Basic details about your store</div>
        <div className="form-grid">
          <div><label className="form-label">Store Name</label><input className="form-input" value={store.name} onChange={e => setStore({ ...store, name: e.target.value })} /></div>
          <div><label className="form-label">Business Email</label><input className="form-input" value={store.email} onChange={e => setStore({ ...store, email: e.target.value })} /></div>
          <div><label className="form-label">Phone</label><input className="form-input" value={store.phone} onChange={e => setStore({ ...store, phone: e.target.value })} /></div>
          <div><label className="form-label">Currency</label>
            <select className="form-select" value={store.currency} onChange={e => setStore({ ...store, currency: e.target.value })}>
              <option>USD ($)</option><option>PKR (₨)</option><option>EUR (€)</option><option>GBP (£)</option>
            </select>
          </div>
          <div className="full"><label className="form-label">Address</label><textarea className="form-textarea" value={store.address} onChange={e => setStore({ ...store, address: e.target.value })} style={{ minHeight: 60 }} /></div>
        </div>
        <div style={{ marginTop: 18, display: 'flex', gap: 10 }}>
          <button className="btn btn-primary btn-sm" onClick={saveStore} disabled={savingStore}>{savingStore ? 'Saving...' : 'Save Changes'}</button>
          <button className="btn btn-ghost btn-sm">Cancel</button>
        </div>
      </div>

      <div className="settings-section">
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Notifications</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>Manage your alert preferences</div>
        {[
          { key: 'lowStock', label: 'Low Stock Alerts', sub: 'Get notified when stock falls below threshold' },
          { key: 'newOrder', label: 'New Order Notifications', sub: 'Alert when a new order is placed' },
          { key: 'updates', label: 'System Updates', sub: 'Notifications about system changes' },
        ].map(item => (
          <div className="settings-row" key={item.key}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{item.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.sub}</div>
            </div>
            <button className={`toggle ${toggles[item.key] ? 'on' : ''}`} onClick={() => setToggles(t => ({ ...t, [item.key]: !t[item.key] }))} />
          </div>
        ))}
      </div>

      <div className="settings-section">
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Change Password</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>Update your account password</div>
        <div className="form-grid">
          <div className="full"><label className="form-label">Current Password</label><input className="form-input" type="password" value={pass.current} onChange={e => setPass({ ...pass, current: e.target.value })} placeholder="••••••••" /></div>
          <div><label className="form-label">New Password</label><input className="form-input" type="password" value={pass.new} onChange={e => setPass({ ...pass, new: e.target.value })} placeholder="••••••••" /></div>
          <div><label className="form-label">Confirm Password</label><input className="form-input" type="password" value={pass.confirm} onChange={e => setPass({ ...pass, confirm: e.target.value })} placeholder="••••••••" /></div>
        </div>
        <div style={{ marginTop: 18 }}>
          <button className="btn btn-primary btn-sm" onClick={savePassword} disabled={savingPass}>{savingPass ? 'Updating...' : 'Update Password'}</button>
        </div>
      </div>

      <div className="settings-section">
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Account Info</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>Your current account details</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0' }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg,#818CF8,#6366F1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18, color: '#fff' }}>
            {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'AD'}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{user?.name || 'Admin User'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{user?.email}</div>
            <span className="badge badge-purple" style={{ marginTop: 4 }}>{user?.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
