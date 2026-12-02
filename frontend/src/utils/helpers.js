export const ROLE_LABELS = {
  admin: 'System Admin',
  user: 'Normal User',
  owner: 'Store Owner',
};

export const getErrorMessage = (err) =>
  err.response?.data?.message || 'Something went wrong. Please try again.';

export const formatRating = (value) => (value === null || value === undefined ? 'No ratings yet' : value.toFixed(1));
