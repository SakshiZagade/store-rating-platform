import { useState } from 'react';
import FormField from '../components/FormField';
import api from '../api/client';
import { getErrorMessage } from '../utils/helpers';
import { validatePassword } from '../utils/validators';

const empty = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function ChangePassword() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    const found = {};
    if (!form.currentPassword) found.currentPassword = 'Current password is required';
    const newPasswordError = validatePassword(form.newPassword);
    if (newPasswordError) found.newPassword = newPasswordError;
    if (form.confirmPassword !== form.newPassword) found.confirmPassword = 'Passwords do not match';

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      const { data } = await api.put('/auth/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setMessage({ type: 'success', text: data.message });
      setForm(empty);
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card narrow">
      <h1>Change password</h1>

      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Current password" name="currentPassword" type="password" value={form.currentPassword} onChange={handleChange} error={errors.currentPassword} />
        <FormField label="New password" name="newPassword" type="password" value={form.newPassword} onChange={handleChange} error={errors.newPassword} placeholder="8-16 characters, 1 uppercase, 1 special" />
        <FormField label="Confirm new password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Updating...' : 'Update password'}
        </button>
      </form>
    </div>
  );
}
