import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';
import UserForm from '../components/UserForm';
import api from '../api/client';

export default function Signup() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const handleSignup = async (values) => {
    await api.post('/auth/signup', values);
    navigate('/login', { state: { message: 'Account created. You can log in now.' } });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create an account</h1>
        <p className="muted">Sign up to start rating stores.</p>

        <UserForm onSubmit={handleSignup} submitLabel="Sign up" />

        <p className="auth-footer">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
