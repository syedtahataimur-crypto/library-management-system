import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function BookForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { auth } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '', author: '', description: '', category: '', total_copies: 1,
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const cats = await apiRequest('/categories/', { token: auth.token });
        setCategories(cats);
        if (isEdit) {
          const book = await apiRequest(`/books/${id}/`, { token: auth.token });
          setForm({
            title: book.title,
            author: book.author,
            description: book.description,
            category: book.category || '',
            total_copies: book.total_copies,
          });
        }
      } catch (err) {
        setServerError(err.message);
      }
    };
    loadData();
  }, [id, isEdit, auth.token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Title is required.';
    if (!form.author.trim()) newErrors.author = 'Author is required.';
    if (Number(form.total_copies) < 1)
      newErrors.total_copies = 'There must be at least 1 copy.';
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
      await apiRequest(isEdit ? `/books/${id}/` : '/books/', {
        method: isEdit ? 'PUT' : 'POST',
        token: auth.token,
        body: {
          title: form.title,
          author: form.author,
          description: form.description,
          category: form.category || null,
          total_copies: Number(form.total_copies),
        },
      });
      navigate('/');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>{isEdit ? 'Edit Book' : 'Add New Book'}</h2>
      {serverError && <p className="alert alert-error">{serverError}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label>Title</label>
        <input name="title" value={form.title} onChange={handleChange} />
        {errors.title && <small className="field-error">{errors.title}</small>}

        <label>Author</label>
        <input name="author" value={form.author} onChange={handleChange} />
        {errors.author && <small className="field-error">{errors.author}</small>}

        <label>Description</label>
        <textarea name="description" rows="4" value={form.description} onChange={handleChange} />

        <label>Category</label>
        <select name="category" value={form.category} onChange={handleChange}>
          <option value="">-- No category --</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <label>Total Copies</label>
        <input type="number" name="total_copies" min="1" value={form.total_copies} onChange={handleChange} />
        {errors.total_copies && <small className="field-error">{errors.total_copies}</small>}

        <button className="btn" disabled={loading}>
          {loading ? 'Saving...' : isEdit ? 'Update Book' : 'Add Book'}
        </button>
      </form>
    </div>
  );
}