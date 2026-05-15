import { useEffect, useState } from 'react';
import { dashboardAPI, reportsAPI } from '../api';
import toast from 'react-hot-toast';

const MONTHS = ['Oct','Nov','Dec','Jan','Feb','Mar','Apr'];
const REVENUE_DATA = [12400,9800,18200,22100,15600,28400,19800];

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

export default function Revenue() {
  const [data, setData] = useState(null);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    Promise.all([dashboardAPI.get(), reportsAPI.get()])
      .then(([d, r]) => { setData(d.data); setReportData(r.data); })
      .catch(() => toast.error('Failed to load revenue data'));
  }, []);

  if (!data) return <div className="loading-screen"><div className="spinner" /></div>;

  const { stats } = data;
  const catRev = reportData?.categoryRevenue || {};
  const maxCat = Math.max(...Object.values(catRev), 1);
  const paidOrders = stats.totalOrders - stats.pendingOrders;
  const avg = paidOrders > 0 ? (stats.totalRevenue / paidOrders) : 0;

  return (
    <div>
      <div className="stats-grid" style={{ marginBottom: 22 }}>
        {[
          { color: 'green', value: `$${stats.totalRevenue?.toLocaleString('en-US', { minimumFractionDigits: 0 }) || 0}`, label: 'Total Revenue', change: '↑ 18% this month' },
          { color: 'purple', value: paidOrders, label: 'Completed Orders', change: '↑ 8%' },
          { color: 'amber', value: `$${avg.toFixed(0)}`, label: 'Avg Order Value', change: '↑ 4%' },
          { color: 'red', value: `$${stats.pendingRevenue?.toFixed(0) || 0}`, label: 'Pending Revenue', change: '↓ 3%' },
        ].map((s, i) => (
          <div className="stat-card" key={i}>
            <div className={`stat-icon ${s.color}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className={`stat-change ${s.change.startsWith('↑') ? 'up' : 'down'}`}>{s.change}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>Monthly Revenue</div>
          <BarChart data={REVENUE_DATA} labels={MONTHS} />
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>Revenue by Category</div>
          {Object.entries(catRev).sort((a, b) => b[1] - a[1]).map(([cat, val]) => (
            <div className="overview-item" key={cat}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{cat}</div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${Math.round(val / maxCat * 100)}%` }} /></div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', marginLeft: 12 }}>${val.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
