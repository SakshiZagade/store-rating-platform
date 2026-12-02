import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import SortableTh from '../components/SortableTh';
import useDebounce from '../hooks/useDebounce';
import useSort from '../hooks/useSort';
import { formatRating, getErrorMessage } from '../utils/helpers';

function StoreRow({ store, onRated }) {
  const [value, setValue] = useState(store.myRating || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setValue(store.myRating || '');
  }, [store.myRating]);

  const handleSubmit = async () => {
    if (!value) {
      setError('Pick a rating first');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.put(`/stores/${store.id}/rating`, { rating: Number(value) });
      await onRated();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr>
      <td>{store.name}</td>
      <td>{store.address}</td>
      <td>{formatRating(store.overallRating)}</td>
      <td>{store.myRating ?? 'Not rated'}</td>
      <td>
        <div className="rate-box">
          <select value={value} onChange={(e) => setValue(e.target.value)} aria-label={`Rating for ${store.name}`}>
            <option value="">Select</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <button className="btn btn-primary btn-small" onClick={handleSubmit} disabled={saving}>
            {store.myRating ? 'Modify rating' : 'Submit rating'}
          </button>
        </div>
        {error && <span className="field-error">{error}</span>}
      </td>
    </tr>
  );
}

export default function StoreList() {
  const [filters, setFilters] = useState({ name: '', address: '' });
  const debouncedFilters = useDebounce(filters);
  const [sort, toggleSort] = useSort({ by: 'name', order: 'asc' });

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStores = useCallback(async () => {
    try {
      const { data } = await api.get('/stores', {
        params: { ...debouncedFilters, sortBy: sort.by, order: sort.order },
      });
      setStores(data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedFilters, sort]);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <>
      <h1>Stores</h1>

      <div className="filters">
        <input name="name" placeholder="Search by store name" value={filters.name} onChange={handleFilter} />
        <input name="address" placeholder="Search by address" value={filters.address} onChange={handleFilter} />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <SortableTh label="Store name" field="name" sort={sort} onSort={toggleSort} />
              <SortableTh label="Address" field="address" sort={sort} onSort={toggleSort} />
              <SortableTh label="Overall rating" field="overallRating" sort={sort} onSort={toggleSort} />
              <th>Your rating</th>
              <th>Rate this store</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((s) => (
              <StoreRow key={s.id} store={s} onRated={loadStores} />
            ))}
            {!loading && stores.length === 0 && (
              <tr><td colSpan="5" className="empty">No stores found.</td></tr>
            )}
            {loading && (
              <tr><td colSpan="5" className="empty">Loading stores...</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
