import { useState } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { signup } from '../api/authApi';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../utils/errors';
import { EMAIL_RE, PASSWORD_RE, USERNAME_RE } from '../utils/validation';

export default function Signup() {
  const navigate = useNavigate();
  const toast = useToast();
  const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  }

  function validate() {
    const er = {};
    if (!values.username.trim()) er.username = 'Username is required';
    else if (!USERNAME_RE.test(values.username.trim())) er.username = '3-30 characters: letters, numbers or underscores';
    if (!values.email.trim()) er.email = 'Email is required';
    else if (!EMAIL_RE.test(values.email.trim())) er.email = 'Enter a valid email address';
    if (!values.password) er.password = 'Password is required';
    else if (!PASSWORD_RE.test(values.password)) er.password = 'At least 8 characters, with a letter and a number';
    if (values.confirm !== values.password) er.confirm = 'Passwords do not match';
    return er;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await signup({ username: values.username.trim(), email: values.email.trim(), password: values.password });
      toast('Account created successfully. Please log in.');
      navigate('/login', { replace: true, state: { signedUp: true } });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Sign up failed.'));
      setErrors(getFieldErrors(err));
    } finally {
      setLoading(false);
    }
  }

  const input = (name, label, props) => (
    <Form.Group className="mb-3" controlId={`signup-${name}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control name={name} value={values[name]} onChange={handleChange} isInvalid={!!errors[name]} {...props} />
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <Card className="auth-card shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4 text-center">Create account</h1>
        {serverError && (
          <Alert variant="danger" role="alert">
            {serverError}
          </Alert>
        )}
        <Form noValidate onSubmit={handleSubmit}>
          {input('username', 'Username', { autoComplete: 'username', autoFocus: true })}
          {input('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {input('password', 'Password', { type: 'password', autoComplete: 'new-password' })}
          {input('confirm', 'Confirm password', { type: 'password', autoComplete: 'new-password' })}
          <Button type="submit" className="w-100 mt-2" disabled={loading}>
            {loading ? <Spinner size="sm" animation="border" /> : 'Sign Up'}
          </Button>
        </Form>
        <p className="mt-3 mb-0 text-center">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </Card.Body>
    </Card>
  );
}
