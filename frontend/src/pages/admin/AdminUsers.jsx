import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import SortableTh from '../../components/SortableTh';
import UserForm from '../../components/UserForm';
import useDebounce from '../../hooks/useDebounce';
import useSort from '../../hooks/useSort';
import { ROLE_LABELS, getErrorMessage } from '../../utils/helpers';

export default function AdminUsers() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const debouncedFilters = useDebounce(filters);
  const [sort, toggleSort] = useSort({ by: 'name', order: 'asc' });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showForm, setShowForm] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/users', {
        params: { ...debouncedFilters, sortBy: sort.by, order: sort.order },
      });
      setUsers(data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedFilters, sort]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleAddUser = async (values) => {
    await api.post('/admin/users', values);
    setNotice('User added successfully');
    setShowForm(false);
    loadUsers();
  };

  return (
    <>
      <div className="page-head">
        <h1>Users</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setNotice(''); }}>
          {showForm ? 'Close form' : 'Add user'}
        </button>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}

      {showForm && (
        <div className="card">
          <h2>Add a new user</h2>
          <UserForm onSubmit={handleAddUser} submitLabel="Add user" showRole />
        </div>
      )}

      <div className="filters">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilter} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilter} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilter} />
        <select name="role" value={filters.role} onChange={handleFilter}>
          <option value="">All roles</option>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <SortableTh label="Name" field="name" sort={sort} onSort={toggleSort} />
              <SortableTh label="Email" field="email" sort={sort} onSort={toggleSort} />
              <SortableTh label="Address" field="address" sort={sort} onSort={toggleSort} />
              <SortableTh label="Role" field="role" sort={sort} onSort={toggleSort} />
              <SortableTh label="Rating" field="rating" sort={sort} onSort={toggleSort} />
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.address}</td>
                <td>{ROLE_LABELS[u.role]}</td>
                <td>{u.role === 'owner' ? (u.rating ?? 'No ratings yet') : '-'}</td>
                <td><Link to={`/admin/users/${u.id}`}>Details</Link></td>
              </tr>
            ))}
            {!loading && users.length === 0 && (
              <tr><td colSpan="6" className="empty">No users match these filters.</td></tr>
            )}
            {loading && (
              <tr><td colSpan="6" className="empty">Loading users...</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
