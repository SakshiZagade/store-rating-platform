export const validateName = (value) => {
  const length = value.trim().length;
  return length < 20 || length > 60 ? 'Name must be between 20 and 60 characters' : '';
};

export const validateEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter a valid email address';

export const validateAddress = (value) => {
  const length = value.trim().length;
  if (length === 0) return 'Address is required';
  return length > 400 ? 'Address cannot exceed 400 characters' : '';
};

export const validatePassword = (value) => {
  if (value.length < 8 || value.length > 16) return 'Password must be 8-16 characters long';
  if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
  if (!/[^A-Za-z0-9]/.test(value)) return 'Password must contain at least one special character';
  return '';
};

// drops empty entries so only real errors are left
export const collectErrors = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
