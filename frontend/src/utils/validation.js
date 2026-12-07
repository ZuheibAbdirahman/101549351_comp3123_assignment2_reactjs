// Client-side validation for usability only. The backend is the source of truth.
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/; // same rule as backend
export const USERNAME_RE = /^[A-Za-z0-9_]{3,30}$/;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB, same as backend

export function validateImage(file) {
  if (!file) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Only JPEG, PNG or WebP images are allowed.';
  if (file.size > MAX_IMAGE_BYTES) return 'Image is too large. Maximum size is 2 MB.';
  return null;
}

export function validateEmployee(values) {
  const errors = {};
  if (!values.first_name.trim()) errors.first_name = 'First name is required';
  if (!values.last_name.trim()) errors.last_name = 'Last name is required';
  if (!values.email.trim()) errors.email = 'Email is required';
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address';
  if (!values.position.trim()) errors.position = 'Position is required';
  if (!values.department.trim()) errors.department = 'Department is required';
  if (values.salary === '' || values.salary === null) errors.salary = 'Salary is required';
  else if (Number.isNaN(Number(values.salary)) || Number(values.salary) < 0) errors.salary = 'Salary must be a positive number';
  if (!values.date_of_joining) errors.date_of_joining = 'Date of joining is required';
  return errors;
}
