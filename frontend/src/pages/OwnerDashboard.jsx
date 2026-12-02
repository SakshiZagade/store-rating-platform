import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import SortableTh from '../components/SortableTh';
import useSort from '../hooks/useSort';
import { formatRating, getErrorMessage } from '../utils/helpers';

export default function OwnerDashboard() {
  const [sort, toggleSort] = useSort({ by: 'name', order: 'asc' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      const response = await api.get('/owner/dashboard', {
        params: { sortBy: sort.by, order: sort.order },
      });
      setData(response.data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [sort]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) return <p className="muted">Loading dashboard...</p>;

  if (!data.store) {
    return (
      <div className="card narrow">
        <h1>My store</h1>
        <p className="muted">No store is linked to your account yet. Ask an administrator to assign one.</p>
      </div>
    );
  }

  return (
    <>
      <h1>{data.store.name}</h1>
      <p className="muted">{data.store.address}</p>

      <div className="stat-grid">
        <div className="stat">
          <span className="stat-value">{data.averageRating ?? '-'}</span>
          <span className="stat-label">Average rating</span>
        </div>
        <div className="stat">
          <span className="stat-value">{data.totalRatings}</span>
          <span className="stat-label">Total ratings</span>
        </div>
      </div>

      <h2>Users who rated your store</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <SortableTh label="Name" field="name" sort={sort} onSort={toggleSort} />
              <SortableTh label="Email" field="email" sort={sort} onSort={toggleSort} />
              <SortableTh label="Rating" field="rating" sort={sort} onSort={toggleSort} />
              <SortableTh label="Rated on" field="ratedAt" sort={sort} onSort={toggleSort} />
            </tr>
          </thead>
          <tbody>
            {data.raters.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.email}</td>
                <td>{r.rating}</td>
                <td>{new Date(r.ratedAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {data.raters.length === 0 && (
              <tr><td colSpan="4" className="empty">Nobody has rated your store yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
