import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../utils/helpers';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return <p className="muted">Loading dashboard...</p>;

  const cards = [
    { label: 'Total users', value: stats.totalUsers, to: '/admin/users' },
    { label: 'Total stores', value: stats.totalStores, to: '/admin/stores' },
    { label: 'Total ratings submitted', value: stats.totalRatings },
  ];

  return (
    <>
      <h1>Admin dashboard</h1>
      <div className="stat-grid">
        {cards.map((card) => (
          <div className="stat" key={card.label}>
            <span className="stat-value">{card.value}</span>
            <span className="stat-label">{card.label}</span>
            {card.to && <Link to={card.to}>View list</Link>}
          </div>
        ))}
      </div>
    </>
  );
}
