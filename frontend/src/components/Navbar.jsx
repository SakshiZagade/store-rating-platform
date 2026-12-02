import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/helpers';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to={homeFor(user.role)} className="brand">
          Store Ratings
        </NavLink>

        <nav className="nav-links">
          {user.role === 'admin' && (
            <>
              <NavLink to="/admin" end>Dashboard</NavLink>
              <NavLink to="/admin/users">Users</NavLink>
              <NavLink to="/admin/stores">Stores</NavLink>
            </>
          )}
          {user.role === 'user' && <NavLink to="/stores">Stores</NavLink>}
          {user.role === 'owner' && <NavLink to="/owner">My Store</NavLink>}
          <NavLink to="/change-password">Change Password</NavLink>
        </nav>

        <div className="nav-user">
          <span>{ROLE_LABELS[user.role]}</span>
          <button className="btn btn-outline" onClick={handleLogout}>Log out</button>
        </div>
      </div>
    </header>
  );
}
