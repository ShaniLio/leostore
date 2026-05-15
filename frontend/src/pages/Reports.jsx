import { useEffect, useState } from 'react';
import { reportsAPI, dashboardAPI } from '../api';
import toast from 'react-hot-toast';

export default function Reports() {
  const [report, setReport] = useState(null);
  const [dash, setDash] = useState(null);

  useEffect(() => {
    Promise.all([reportsAPI.get(), dashboardAPI.get()])
      .then(([r, d]) => { setReport(r.data); setDash(d.data); })
      .catch(() => toast.error('Failed to load reports'));
  }, []);

  if (!report || !dash) return <div className="loading-screen"><div className="spinner" /></div>;

  const { stats, statusCounts } = dash;
  const maxStatus = Math.max(...Object.values(statusCounts), 1);

  return (
    <div>
      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 4 }}>Inventory Summary</div>
          <div className="card-sub" style={{ marginBottom: 16 }}>Current stock status</div>
          {[
            ['Total Products', stats.totalProducts, 'badge-info'],
            ['In Stock', stats.totalProducts - stats.lowStockCount - stats.outOfStockCount, 'badge-success'],
            ['Low Stock (≤10)', stats.lowStockCount, 'badge-warning'],
            ['Out of Stock', stats.outOfStockCount, 'badge-danger'],
          ].map(([label, val, cls]) => (
            <div className="overview-item" key={label}>
              <span style={{ fontSize: 13 }}>{label}</span>
              <span className={`badge ${cls}`}>{val}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 4 }}>Sales Performance</div>
          <div className="card-sub" style={{ marginBottom: 16 }}>Order status breakdown</div>
          {Object.entries(statusCounts).map(([status, count]) => {
            const cls = status === 'Delivered' ? 'badge-success' : status === 'Shipped' ? 'badge-info' : status === 'Processing' ? 'badge-warning' : 'badge-gray';
            return (
              <div className="overview-item" key={status}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{status}</div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${Math.round(count / maxStatus * 100)}%` }} /></div>
                </div>
                <span className={`badge ${cls}`} style={{ marginLeft: 12 }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 16 }}>Top Selling Products</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Rank</th><th>Product</th><th>Category</th><th>Units Sold</th><th>Revenue</th><th>Stock</th></tr></thead>
            <tbody>
              {report.topProducts?.map((p, i) => (
                <tr key={p.id || i}>
                  <td><span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 14 }}>#{i + 1}</span></td>
                  <td><div className="product-info"><div className="product-avatar">{(p.name || '?').charAt(0)}</div><div className="product-name">{p.name}</div></div></td>
                  <td><span className="badge badge-purple">{p.category}</span></td>
                  <td style={{ fontWeight: 600 }}>{p.unitsSold}</td>
                  <td style={{ fontWeight: 700 }}>${p.revenue?.toFixed(2)}</td>
                  <td><span className={`badge ${p.stock <= 10 ? 'badge-warning' : 'badge-success'}`}>{p.stock}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
