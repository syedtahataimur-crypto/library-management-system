import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Books() {
  const { auth } = useAuth();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadBooks = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(
        `/books/?search=${encodeURIComponent(query)}`,
        { token: auth.token }
      );
      setBooks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadBooks(search);
  };

  const handleBorrow = async (id) => {
    setMessage('');
    setError('');
    try {
      await apiRequest(`/books/${id}/borrow/`, { method: 'POST', token: auth.token });
      setMessage('Book borrowed successfully. Due in 14 days.');
      loadBooks(search);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this book permanently?')) return;
    setMessage('');
    setError('');
    try {
      await apiRequest(`/books/${id}/`, { method: 'DELETE', token: auth.token });
      setMessage('Book deleted.');
      loadBooks(search);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>All Books</h2>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          placeholder="Search by title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn">Search</button>
      </form>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p>Loading books...</p>}
      {!loading && books.length === 0 && !error && <p>No books found.</p>}

      <div className="grid">
        {books.map((book) => (
          <div className="card" key={book.id}>
            <h3>{book.title}</h3>
            <p className="muted">by {book.author}</p>
            {book.category_name && <span className="badge">{book.category_name}</span>}
            <p>{book.description || 'No description.'}</p>
            <p>
              <strong>Available:</strong> {book.available_copies} / {book.total_copies}
            </p>

            <div className="actions">
              <button
                className="btn btn-small"
                disabled={book.available_copies < 1}
                onClick={() => handleBorrow(book.id)}
              >
                {book.available_copies < 1 ? 'Unavailable' : 'Borrow'}
              </button>

              {auth.is_staff && (
                <>
                  <Link className="btn btn-small btn-light" to={`/books/${book.id}/edit`}>
                    Edit
                  </Link>
                  <button
                    className="btn btn-small btn-danger"
                    onClick={() => handleDelete(book.id)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}