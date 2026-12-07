import api from './axiosClient';

export async function signup({ username, email, password }) {
  const { data } = await api.post('/user/signup', { username, email, password });
  return data;
}

// identifier may be a username or an email
export async function login({ identifier, password }) {
  const isEmail = identifier.includes('@');
  const body = isEmail ? { email: identifier, password } : { username: identifier, password };
  const { data } = await api.post('/user/login', body);
  return data; // { message, token, user }
}
