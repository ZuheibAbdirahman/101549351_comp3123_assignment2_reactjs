import { useState } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { EMAIL_RE } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [values, setValues] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const sessionExpired = params.get('session') === 'expired';
  const justSignedUp = location.state?.signedUp;

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  }

  function validate() {
    const er = {};
    const id = values.identifier.trim();
    if (!id) er.identifier = 'Username or email is required';
    else if (id.includes('@') && !EMAIL_RE.test(id)) er.identifier = 'Enter a valid email address';
    if (!values.password) er.password = 'Password is required';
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
      const data = await login(values.identifier.trim(), values.password);
      toast(`Welcome back, ${data.user.username}!`);
      navigate(location.state?.from || '/employees', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Login failed.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="auth-card shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4 text-center">Login</h1>
        {sessionExpired && !serverError && <Alert variant="warning">Your session has expired. Please log in again.</Alert>}
        {justSignedUp && !serverError && <Alert variant="success">Account created. You can log in now.</Alert>}
        {serverError && (
          <Alert variant="danger" role="alert">
            {serverError}
          </Alert>
        )}
        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="login-identifier">
            <Form.Label>Username or email</Form.Label>
            <Form.Control
              name="identifier"
              value={values.identifier}
              onChange={handleChange}
              isInvalid={!!errors.identifier}
              autoComplete="username"
              autoFocus
            />
            <Form.Control.Feedback type="invalid">{errors.identifier}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-4" controlId="login-password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              name="password"
              value={values.password}
              onChange={handleChange}
              isInvalid={!!errors.password}
              autoComplete="current-password"
            />
            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
          </Form.Group>
          <Button type="submit" className="w-100" disabled={loading}>
            {loading ? <Spinner size="sm" animation="border" /> : 'Login'}
          </Button>
        </Form>
        <p className="mt-3 mb-0 text-center">
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </Card.Body>
    </Card>
  );
}
