import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Form, Row, Col, Card, Spinner, Alert, ButtonGroup, Badge } from 'react-bootstrap';
import { getEmployees, searchEmployees, deleteEmployee } from '../api/employeeApi';
import Avatar from '../components/Avatar';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import useDebounce from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { formatSalary, formatDate } from '../utils/format';

export default function EmployeeList() {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const dept = useDebounce(department.trim());
  const pos = useDebounce(position.trim());
  const isSearching = Boolean(dept || pos);

  // Searching calls the backend search API; otherwise the full list is fetched
  const { data: employees = [], isLoading, isError, error, isFetching, refetch } = useQuery({
    queryKey: isSearching ? ['employees', 'search', dept, pos] : ['employees'],
    queryFn: () => (isSearching ? searchEmployees({ department: dept, position: pos }) : getEmployees()),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteEmployee(id),
    onSuccess: () => {
      toast('Employee deleted.');
      setToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: (err) => {
      toast(getErrorMessage(err, 'Could not delete employee.'), 'danger');
      setToDelete(null);
    },
  });

  function clearSearch() {
    setDepartment('');
    setPosition('');
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h1 className="h3 mb-0">Employee List</h1>
        <Button as={Link} to="/employees/add" variant="primary">
          + Add Employee
        </Button>
      </div>

      <Card className="mb-3 shadow-sm">
        <Card.Body>
          <Form onSubmit={(e) => e.preventDefault()} role="search" aria-label="Search employees">
            <Row className="g-2 align-items-end">
              <Col md={5}>
                <Form.Group controlId="search-department">
                  <Form.Label>Department</Form.Label>
                  <Form.Control
                    placeholder="e.g. Engineering"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={5}>
                <Form.Group controlId="search-position">
                  <Form.Label>Position</Form.Label>
                  <Form.Control placeholder="e.g. Developer" value={position} onChange={(e) => setPosition(e.target.value)} />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Button variant="outline-secondary" className="w-100" onClick={clearSearch} disabled={!department && !position}>
                  Clear
                </Button>
              </Col>
            </Row>
          </Form>
          {isSearching && (
            <div className="mt-2 small text-muted" aria-live="polite">
              Showing search results{dept && <> for department <Badge bg="secondary">{dept}</Badge></>}
              {pos && <> and position <Badge bg="secondary">{pos}</Badge></>} ({employees.length} found)
              {isFetching && <Spinner size="sm" animation="border" className="ms-2" />}
            </div>
          )}
        </Card.Body>
      </Card>

      {isLoading ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
          <div className="mt-2">Loading employees...</div>
        </div>
      ) : isError ? (
        <Alert variant="danger" className="d-flex justify-content-between align-items-center">
          <span>{getErrorMessage(error, 'Could not load employees.')}</span>
          <Button variant="outline-danger" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </Alert>
      ) : employees.length === 0 ? (
        <Card className="text-center py-5 shadow-sm">
          <Card.Body>
            {isSearching ? (
              <>
                <p className="mb-3">No employees match your search.</p>
                <Button variant="outline-secondary" onClick={clearSearch}>
                  Clear search
                </Button>
              </>
            ) : (
              <>
                <p className="mb-3">No employees yet.</p>
                <Button as={Link} to="/employees/add">
                  Add your first employee
                </Button>
              </>
            )}
          </Card.Body>
        </Card>
      ) : (
        <Card className="shadow-sm">
          <Table responsive hover className="employee-table mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Photo</th>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Position</th>
                <th scope="col">Department</th>
                <th scope="col" className="d-none d-lg-table-cell">Salary</th>
                <th scope="col" className="d-none d-lg-table-cell">Joined</th>
                <th scope="col" className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td>
                    <Avatar employee={emp} size={42} />
                  </td>
                  <td>
                    {emp.first_name} {emp.last_name}
                  </td>
                  <td className="text-break">{emp.email}</td>
                  <td>{emp.position}</td>
                  <td>{emp.department}</td>
                  <td className="d-none d-lg-table-cell">{formatSalary(emp.salary)}</td>
                  <td className="d-none d-lg-table-cell">{formatDate(emp.date_of_joining)}</td>
                  <td className="text-end">
                    <ButtonGroup size="sm">
                      <Button variant="info" className="text-white" onClick={() => navigate(`/employees/${emp._id}`)}>
                        View
                      </Button>
                      <Button variant="warning" onClick={() => navigate(`/employees/${emp._id}/edit`)}>
                        Update
                      </Button>
                      <Button variant="danger" onClick={() => setToDelete(emp)}>
                        Delete
                      </Button>
                    </ButtonGroup>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <ConfirmDeleteModal
        show={!!toDelete}
        employee={toDelete}
        loading={deleteMutation.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => deleteMutation.mutate(toDelete._id)}
      />
    </>
  );
}
