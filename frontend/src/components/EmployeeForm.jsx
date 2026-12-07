import { useEffect, useState } from 'react';
import { Form, Row, Col, Button, Spinner, Card, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { validateEmployee, validateImage, ALLOWED_IMAGE_TYPES } from '../utils/validation';
import { toDateInput } from '../utils/format';

const EMPTY = {
  first_name: '',
  last_name: '',
  email: '',
  position: '',
  department: '',
  salary: '',
  date_of_joining: '',
};

// Shared controlled form for Add and Update.
// onSubmit(values, file, removePicture) must return a promise.
export default function EmployeeForm({ initial, submitLabel, onSubmit, serverError, serverFieldErrors = {}, cancelTo }) {
  const [values, setValues] = useState(() =>
    initial
      ? {
          ...EMPTY,
          ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, initial[k] ?? ''])),
          date_of_joining: toDateInput(initial.date_of_joining),
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileError, setFileError] = useState('');
  const [removePicture, setRemovePicture] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Free the preview URL when it changes or the form unmounts
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const allErrors = { ...serverFieldErrors, ...errors };

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  }

  function handleFile(e) {
    const selected = e.target.files?.[0] || null;
    const problem = validateImage(selected);
    if (problem) {
      setFileError(problem);
      setFile(null);
      setPreview(null);
      e.target.value = '';
      return;
    }
    setFileError('');
    setFile(selected);
    setRemovePicture(false);
    setPreview(selected ? URL.createObjectURL(selected) : null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateEmployee(values);
    setErrors(found);
    if (Object.keys(found).length || fileError) return;

    setSubmitting(true);
    try {
      await onSubmit(
        { ...values, first_name: values.first_name.trim(), last_name: values.last_name.trim(), email: values.email.trim() },
        file,
        removePicture
      );
    } finally {
      setSubmitting(false);
    }
  }

  const field = (name, label, props = {}) => (
    <Form.Group as={Col} md={6} className="mb-3" controlId={`emp-${name}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control name={name} value={values[name]} onChange={handleChange} isInvalid={!!allErrors[name]} {...props} />
      <Form.Control.Feedback type="invalid">{allErrors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  const hasExisting = initial?.profile_picture && !removePicture;

  return (
    <Card className="shadow-sm">
      <Card.Body>
        {serverError && (
          <Alert variant="danger" role="alert">
            {serverError}
          </Alert>
        )}
        <Form noValidate onSubmit={handleSubmit}>
          <Row className="mb-3 align-items-center">
            <Col xs="auto">
              {preview ? (
                <Avatar src={preview} employee={values} size={120} />
              ) : (
                <Avatar employee={hasExisting ? initial : values} size={120} />
              )}
            </Col>
            <Col>
              <Form.Group controlId="emp-picture">
                <Form.Label>Profile picture (optional)</Form.Label>
                <Form.Control
                  type="file"
                  accept={ALLOWED_IMAGE_TYPES.join(',')}
                  onChange={handleFile}
                  isInvalid={!!fileError || !!allErrors.profile_picture}
                />
                <Form.Control.Feedback type="invalid">{fileError || allErrors.profile_picture}</Form.Control.Feedback>
                <Form.Text muted>JPEG, PNG or WebP, up to 2 MB.</Form.Text>
              </Form.Group>
              {initial?.profile_picture && !file && (
                <Form.Check
                  className="mt-2"
                  type="checkbox"
                  id="emp-remove-picture"
                  label="Remove current picture"
                  checked={removePicture}
                  onChange={(e) => setRemovePicture(e.target.checked)}
                />
              )}
            </Col>
          </Row>

          <Row>
            {field('first_name', 'First name', { autoComplete: 'given-name', required: true })}
            {field('last_name', 'Last name', { autoComplete: 'family-name', required: true })}
            {field('email', 'Email', { type: 'email', autoComplete: 'off', required: true })}
            {field('position', 'Position', { placeholder: 'e.g. Developer', required: true })}
            {field('department', 'Department', { placeholder: 'e.g. Engineering', required: true })}
            {field('salary', 'Salary (CAD)', { type: 'number', min: 0, step: '0.01', required: true })}
            {field('date_of_joining', 'Date of joining', { type: 'date', required: true })}
          </Row>

          <div className="d-flex gap-2 justify-content-end">
            <Button as={Link} to={cancelTo} variant="outline-secondary" disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner size="sm" animation="border" className="me-2" /> Saving...
                </>
              ) : (
                submitLabel
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}
