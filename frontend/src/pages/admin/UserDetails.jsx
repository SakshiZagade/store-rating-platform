import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { ROLE_LABELS, formatRating, getErrorMessage } from '../../utils/helpers';

export default function UserDetails() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/admin/users/${id}`)
      .then(({ data }) => setUser(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  return (
    <div className="card narrow">
      <Link to="/admin/users">&larr; Back to users</Link>
      <h1>User details</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {!user && !error && <p className="muted">Loading...</p>}

      {user && (
        <dl className="details">
          <dt>Name</dt>
          <dd>{user.name}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Address</dt>
          <dd>{user.address}</dd>
          <dt>Role</dt>
          <dd>{ROLE_LABELS[user.role]}</dd>
          {user.role === 'owner' && (
            <>
              <dt>Store rating</dt>
              <dd>{formatRating(user.rating)}</dd>
            </>
          )}
        </dl>
      )}
    </div>
  );
}
