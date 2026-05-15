import { useEffect, useState } from 'react';
import { dashboardAPI } from '../api';
import toast from 'react-hot-toast';

const AVATAR_COLORS = ['#4F46E5','#10B981','#F59E0B','#EF4444','#3B82F6','#8B5CF6'];
const MONTHS = ['Oct','Nov','Dec','Jan','Feb','Mar','Apr'];
const SALES_DATA = [42000,38000,55000,61000,48000,72000,65000];

function StatCard({ icon, value, label, change, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {change && <div className="stat-change up">↑ {change}</div>}
    </div>
  );
}

function BarChart({ data, labels }) {
  const max = Math.max(...data, 1);
  return (
    <>
      <div className="bar-chart">
        {data.map((v, i) => (
          <div className="bar-col" key={i}>
            <div className="bar-fill" style={{ height: `${Math.round(v / max * 100)}%` }} title={`$${v.toLocaleString()}`} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {labels.map((l, i) => <span key={i} className="bar-label" style={{ flex: 1, textAlign: 'center' }}>{l}</span>)}
      </div>
    </>
  );
}

function statusBadge(s) {
  return s === 'Delivered' ? 'badge-success' : s === 'Shipped' ? 'badge-info' : s === 'Processing' ? 'badge-warning' : 'badge-gray';
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   dashboardAPI.get()
  //     .then(r => setData(r.data))
  //     .catch(() => toast.error('Failed to load dashboard'))
  //     .finally(() => setLoading(false));
  // }, []);

  useEffect(() => {
    dashboardAPI.get()
      .then(r => {
        setData(r.data);
        // Low stock alerts
        // Low stock alerts
       const lowItems = r.data.lowStock || [];
        if (lowItems.length > 0) {
          toast.custom(t => (
            <div style={{
              opacity: t.visible ? 1 : 0,
              transform: t.visible ? 'translateY(0)' : 'translateY(-20px)',
              transition: 'all 0.4s ease',
              background: '#1e1b4b',
              color: '#fff',
              borderRadius: 14,
              padding: '14px 18px',
              minWidth: 280,
              boxShadow: '0 8px 32px rgba(99,102,241,0.25)',
              borderLeft: '4px solid #f59e0b',
            }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                ⚠️ Low Stock Alert <span style={{ background: '#f59e0b', color: '#000', borderRadius: 99, padding: '1px 8px', fontSize: 11 }}>{lowItems.length} items</span>
              </div>
              {lowItems.slice(0, 4).map(p => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <span>{p.name}</span>
                  <span style={{ color: p.stock === 0 ? '#ef4444' : p.stock <= 5 ? '#f59e0b' : '#60a5fa', fontWeight: 700 }}>
                    {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                  </span>
                </div>
              ))}
              {lowItems.length > 4 && <div style={{ fontSize: 11, color: '#a5b4fc', marginTop: 6 }}>+{lowItems.length - 4} more items...</div>}
            </div>
          ), { duration: 3000 });
        
        }
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!data) return null;

  const { stats, lowStock, recentOrders, categoryCounts } = data;
  const maxCat = Math.max(...Object.values(categoryCounts || {}), 1);

  return (
    <div>
      <div className="stats-grid">
        <StatCard color="purple" value={stats.totalProducts} label="Total Products" change="12% this month"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>} />
        <StatCard color="green" value={stats.totalOrders} label="Total Orders" change="8% this month"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>} />
        <StatCard color="amber" value={stats.totalCustomers} label="Total Customers" change="5% this month"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>} />
        <StatCard color="red" value={`$${stats.totalRevenue?.toLocaleString('en-US', { minimumFractionDigits: 0 }) || 0}`} label="Total Revenue" change="18% this month"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>} />
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Sales Overview</div><div className="card-sub">Last 7 months</div></div>
          </div>
          <BarChart data={SALES_DATA} labels={MONTHS} />
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Low Stock Alert</div></div>
          {lowStock?.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px', fontSize: 13 }}>✓ All products well stocked</div>}
          {lowStock?.slice(0, 5).map(p => {
            const pct = Math.min(100, Math.round(p.stock / 50 * 100));
            const color = p.stock <= 5 ? 'var(--danger)' : p.stock <= 10 ? 'var(--warning)' : 'var(--info)';
            return (
              <div className="overview-item" key={p.id}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                  <div className="stock-bar"><div className="stock-fill" style={{ width: `${pct}%`, background: color }} /></div>
                </div>
                <span className={`badge ${p.stock <= 5 ? 'badge-danger' : p.stock <= 10 ? 'badge-warning' : 'badge-info'}`}>{p.stock} left</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Orders</div>
          </div>
          {recentOrders?.map(o => (
            <div className="overview-item" key={o.id}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{o.id}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{o.customer?.firstName} {o.customer?.lastName} · {o.product?.name}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>${o.total?.toFixed(2)}</div>
                <span className={`badge ${statusBadge(o.status)}`}>{o.status}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Top Categories</div></div>
          {Object.entries(categoryCounts || {}).sort((a, b) => b[1] - a[1]).map(([cat, cnt]) => (
            <div className="overview-item" key={cat}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{cat}</div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${Math.round(cnt / maxCat * 100)}%` }} /></div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', marginLeft: 12 }}>{cnt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
