import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import EmployeeForm from '../components/EmployeeForm';
import { createEmployee } from '../api/employeeApi';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../utils/errors';

export default function AddEmployee() {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(values, file) {
    setServerError('');
    setFieldErrors({});
    try {
      await createEmployee(values, file);
      await queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast('Employee added successfully.');
      navigate('/employees');
    } catch (err) {
      setServerError(getErrorMessage(err, 'Could not add employee.'));
      setFieldErrors(getFieldErrors(err));
    }
  }

  return (
    <>
      <h1 className="h3 mb-3">Add Employee</h1>
      <EmployeeForm
        submitLabel="Save"
        onSubmit={handleSubmit}
        serverError={serverError}
        serverFieldErrors={fieldErrors}
        cancelTo="/employees"
      />
    </>
  );
}
