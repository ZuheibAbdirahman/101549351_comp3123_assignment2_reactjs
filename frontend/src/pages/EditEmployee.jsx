import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Spinner, Alert, Button } from 'react-bootstrap';
import EmployeeForm from '../components/EmployeeForm';
import { getEmployee, updateEmployee } from '../api/employeeApi';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../utils/errors';

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const { data: employee, isLoading, isError, error } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => getEmployee(id),
  });

  async function handleSubmit(values, file, removePicture) {
    setServerError('');
    setFieldErrors({});
    try {
      await updateEmployee(id, values, file, removePicture);
      await queryClient.invalidateQueries({ queryKey: ['employees'] });
      await queryClient.invalidateQueries({ queryKey: ['employee', id] });
      toast('Employee updated successfully.');
      navigate(`/employees/${id}`);
    } catch (err) {
      setServerError(getErrorMessage(err, 'Could not update employee.'));
      setFieldErrors(getFieldErrors(err));
    }
  }

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="danger">
        <p>{getErrorMessage(error, 'Could not load employee.')}</p>
        <Button as={Link} to="/employees" variant="outline-danger" size="sm">
          Back to list
        </Button>
      </Alert>
    );
  }

  return (
    <>
      <h1 className="h3 mb-3">
        Update Employee: {employee.first_name} {employee.last_name}
      </h1>
      <EmployeeForm
        key={employee._id + employee.updated_at}
        initial={employee}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        serverError={serverError}
        serverFieldErrors={fieldErrors}
        cancelTo={`/employees/${id}`}
      />
    </>
  );
}
