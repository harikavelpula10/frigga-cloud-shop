import { useState } from 'react';
import api from './api';

function AuthForm({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setError('');
    if (!form.email || !form.password || (mode === 'register' && !form.name)) {
      setError('Please fill all fields');
      return;
    }
    setBusy(true);
    try {
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : form;
      const res = await api.post(`/auth/${mode}`, payload);
      onSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-box">
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      {mode === 'register' && (
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
        />
      )}
      <input
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
      />
      {error && <p className="error">{error}</p>}
      <button className="btn" onClick={handleSubmit} disabled={busy}>
        {busy ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
      </button>
      <p
        className="link"
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login');
          setError('');
        }}
      >
        {mode === 'login'
          ? 'New user? Register'
          : 'Already have an account? Login'}
      </p>
    </div>
  );
}

export default AuthForm;