import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { getEmployee, deleteEmployee } from '../api/employeeApi';
import Avatar from '../components/Avatar';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { formatDate, formatSalary } from '../utils/format';

function Detail({ label, children }) {
  return (
    <Col sm={6} className="mb-3">
      <div className="detail-label">{label}</div>
      <div className="fs-5 text-break">{children}</div>
    </Col>
  );
}

export default function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState(false);

  const { data: emp, isLoading, isError, error } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => getEmployee(id),
  });

  const del = useMutation({
    mutationFn: () => deleteEmployee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.removeQueries({ queryKey: ['employee', id] });
      toast('Employee deleted.');
      navigate('/employees', { replace: true });
    },
    onError: (err) => {
      setConfirm(false);
      toast(getErrorMessage(err, 'Could not delete employee.'), 'danger');
    },
  });

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
      </div>
    );
  }

  if (isError) {
    // 404 also covers another user's employee: the backend never reveals it
    return (
      <Alert variant="danger">
        <Alert.Heading>Employee not available</Alert.Heading>
        <p>{getErrorMessage(error, 'Could not load employee.')}</p>
        <Button as={Link} to="/employees" variant="outline-danger" size="sm">
          Back to list
        </Button>
      </Alert>
    );
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h1 className="h3 mb-0">Employee Details</h1>
        <Button as={Link} to="/employees" variant="outline-secondary">
          Back to list
        </Button>
      </div>
      <Card className="shadow-sm">
        <Card.Body>
          <Row className="align-items-center mb-4">
            <Col xs="auto">
              <Avatar employee={emp} size={140} />
            </Col>
            <Col>
              <h2 className="h4 mb-1">
                {emp.first_name} {emp.last_name}
              </h2>
              <div className="text-muted">
                {emp.position} · {emp.department}
              </div>
            </Col>
          </Row>
          <Row>
            <Detail label="First name">{emp.first_name}</Detail>
            <Detail label="Last name">{emp.last_name}</Detail>
            <Detail label="Email">{emp.email}</Detail>
            <Detail label="Position">{emp.position}</Detail>
            <Detail label="Department">{emp.department}</Detail>
            <Detail label="Salary">{formatSalary(emp.salary)}</Detail>
            <Detail label="Date of joining">{formatDate(emp.date_of_joining)}</Detail>
            <Detail label="Last updated">{formatDate(emp.updated_at)}</Detail>
          </Row>
          <div className="d-flex gap-2 justify-content-end">
            <Button variant="warning" onClick={() => navigate(`/employees/${id}/edit`)}>
              Update
            </Button>
            <Button variant="danger" onClick={() => setConfirm(true)}>
              Delete
            </Button>
          </div>
        </Card.Body>
      </Card>
      <ConfirmDeleteModal
        show={confirm}
        employee={emp}
        loading={del.isPending}
        onCancel={() => setConfirm(false)}
        onConfirm={() => del.mutate()}
      />
    </>
  );
}
