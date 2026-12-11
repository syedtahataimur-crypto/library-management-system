import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Register() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { saveAuth } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.username.trim()) newErrors.username = 'Username is required.';
    if (!form.email.trim()) newErrors.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      newErrors.email = 'Enter a valid email address.';
    if (form.password.length < 6)
      newErrors.password = 'Password must be at least 6 characters.';
    if (form.confirm !== form.password)
      newErrors.confirm = 'Passwords do not match.';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      const data = await apiRequest('/register/', {
        method: 'POST',
        body: {
          username: form.username,
          email: form.email,
          password: form.password,
        },
      });
      saveAuth(data);
      navigate('/');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>Create Account</h2>
      {serverError && <p className="alert alert-error">{serverError}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label>Username</label>
        <input name="username" value={form.username} onChange={handleChange} />
        {errors.username && <small className="field-error">{errors.username}</small>}

        <label>Email</label>
        <input name="email" value={form.email} onChange={handleChange} />
        {errors.email && <small className="field-error">{errors.email}</small>}

        <label>Password</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} />
        {errors.password && <small className="field-error">{errors.password}</small>}

        <label>Confirm Password</label>
        <input type="password" name="confirm" value={form.confirm} onChange={handleChange} />
        {errors.confirm && <small className="field-error">{errors.confirm}</small>}

        <button className="btn" disabled={loading}>
          {loading ? 'Creating...' : 'Register'}
        </button>
      </form>
      <p className="muted">
        Already registered? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}