import { useCallback, useEffect, useState } from 'react';
import api from '../../api/client';
import FormField from '../../components/FormField';
import SortableTh from '../../components/SortableTh';
import useDebounce from '../../hooks/useDebounce';
import useSort from '../../hooks/useSort';
import { getErrorMessage } from '../../utils/helpers';
import { validateName, validateEmail, validateAddress, collectErrors } from '../../utils/validators';

const emptyStore = { name: '', email: '', address: '', ownerId: '' };

function AddStoreForm({ onAdded }) {
  const [values, setValues] = useState(emptyStore);
  const [errors, setErrors] = useState({});
  const [owners, setOwners] = useState([]);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get('/admin/users', { params: { role: 'owner', sortBy: 'name', order: 'asc' } })
      .then(({ data }) => setOwners(data))
      .catch(() => setOwners([]));
  }, []);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const found = collectErrors({
      name: validateName(values.name).replace('Name', 'Store name'),
      email: validateEmail(values.email),
      address: validateAddress(values.address),
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      await api.post('/admin/stores', {
        name: values.name.trim(),
        email: values.email.trim(),
        address: values.address.trim(),
        ownerId: values.ownerId || undefined,
      });
      setValues(emptyStore);
      onAdded();
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Add a new store</h2>
      {serverError && <div className="alert alert-error">{serverError}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Store name" name="name" value={values.name} onChange={handleChange} error={errors.name} placeholder="Between 20 and 60 characters" />
        <FormField label="Store email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
        <FormField label="Address" name="address" as="textarea" rows="3" value={values.address} onChange={handleChange} error={errors.address} />
        <FormField label="Store owner (optional)" name="ownerId" as="select" value={values.ownerId} onChange={handleChange}>
          <option value="">No owner assigned</option>
          {owners.map((o) => (
            <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
          ))}
        </FormField>
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : 'Add store'}
        </button>
      </form>
    </div>
  );
}

export default function AdminStores() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const debouncedFilters = useDebounce(filters);
  const [sort, toggleSort] = useSort({ by: 'name', order: 'asc' });

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showForm, setShowForm] = useState(false);

  const loadStores = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/stores', {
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

  const handleAdded = () => {
    setNotice('Store added successfully');
    setShowForm(false);
    loadStores();
  };

  return (
    <>
      <div className="page-head">
        <h1>Stores</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setNotice(''); }}>
          {showForm ? 'Close form' : 'Add store'}
        </button>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {showForm && <AddStoreForm onAdded={handleAdded} />}

      <div className="filters">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilter} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilter} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilter} />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <SortableTh label="Name" field="name" sort={sort} onSort={toggleSort} />
              <SortableTh label="Email" field="email" sort={sort} onSort={toggleSort} />
              <SortableTh label="Address" field="address" sort={sort} onSort={toggleSort} />
              <SortableTh label="Rating" field="rating" sort={sort} onSort={toggleSort} />
            </tr>
          </thead>
          <tbody>
            {stores.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.address}</td>
                <td>{s.rating ?? 'No ratings yet'}</td>
              </tr>
            ))}
            {!loading && stores.length === 0 && (
              <tr><td colSpan="4" className="empty">No stores match these filters.</td></tr>
            )}
            {loading && (
              <tr><td colSpan="4" className="empty">Loading stores...</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
