// Turns any Axios error into a friendly message. Never exposes stack traces or raw objects.
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (!error.response) {
    if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
    return 'Cannot reach the server. Check your connection or try again later.';
  }
  const { status, data } = error.response;
  switch (status) {
    case 400:
      return data?.message && data.message !== 'Validation failed'
        ? data.message
        : 'Some fields are invalid. Please check the form.';
    case 401:
      return data?.message || 'Invalid credentials.';
    case 403:
      return 'You do not have permission to access this employee.';
    case 404:
      return data?.message || 'Not found.';
    case 409:
      return data?.message || 'This record already exists.';
    case 429:
      return data?.message || 'Too many attempts. Please wait a few minutes and try again.';
    default:
      return status >= 500 ? 'Server error. Please try again later.' : data?.message || fallback;
  }
}

// Field-level validation errors from the backend: { field: message }
export function getFieldErrors(error) {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, e) => {
    if (e.field && !acc[e.field]) acc[e.field] = e.message;
    return acc;
  }, {});
}
