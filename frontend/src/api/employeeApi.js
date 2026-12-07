import api from './axiosClient';

// Build multipart/form-data so the profile picture can be sent with the other fields
function toFormData(values, file, removePicture) {
  const fd = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null) fd.append(key, value);
  });
  if (file) fd.append('profile_picture', file);
  if (removePicture) fd.append('remove_picture', 'true');
  return fd;
}

export async function getEmployees() {
  const { data } = await api.get('/emp/employees');
  return data;
}

// Uses the backend search API (department and/or position)
export async function searchEmployees({ department, position }) {
  const params = {};
  if (department) params.department = department;
  if (position) params.position = position;
  const { data } = await api.get('/emp/employees/search', { params });
  return data;
}

export async function getEmployee(id) {
  const { data } = await api.get(`/emp/employees/${id}`);
  return data;
}

export async function createEmployee(values, file) {
  const { data } = await api.post('/emp/employees', toFormData(values, file));
  return data;
}

export async function updateEmployee(id, values, file, removePicture) {
  const { data } = await api.put(`/emp/employees/${id}`, toFormData(values, file, removePicture));
  return data;
}

export async function deleteEmployee(id) {
  await api.delete('/emp/employees', { params: { eid: id } });
}
