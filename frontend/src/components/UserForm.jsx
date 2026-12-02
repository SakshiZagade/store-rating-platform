import { useState } from 'react';
import FormField from './FormField';
import { ROLE_LABELS, getErrorMessage } from '../utils/helpers';
import {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
  collectErrors,
} from '../utils/validators';

const initialValues = { name: '', email: '', address: '', password: '', role: 'user' };

export default function UserForm({ onSubmit, submitLabel, showRole = false }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const found = collectErrors({
      name: validateName(values.name),
      email: validateEmail(values.email),
      address: validateAddress(values.address),
      password: validatePassword(values.password),
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      address: values.address.trim(),
      password: values.password,
    };
    if (showRole) payload.role = values.role;

    setLoading(true);
    try {
      await onSubmit(payload);
      setValues(initialValues);
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && <div className="alert alert-error">{serverError}</div>}

      <FormField label="Full name" name="name" value={values.name} onChange={handleChange} error={errors.name} placeholder="Between 20 and 60 characters" />
      <FormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
      <FormField label="Address" name="address" as="textarea" rows="3" value={values.address} onChange={handleChange} error={errors.address} />
      <FormField label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} placeholder="8-16 characters, 1 uppercase, 1 special" />

      {showRole && (
        <FormField label="Role" name="role" as="select" value={values.role} onChange={handleChange}>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </FormField>
      )}

      <button className="btn btn-primary" type="submit" disabled={loading}>
        {loading ? 'Please wait...' : submitLabel}
      </button>
    </form>
  );
}
