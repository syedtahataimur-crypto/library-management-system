import { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function MyBorrowings() {
  const { auth } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadRecords = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/borrowings/', { token: auth.token });
      setRecords(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReturn = async (id) => {
    setError('');
    setMessage('');
    try {
      await apiRequest(`/borrowings/${id}/return/`, { method: 'POST', token: auth.token });
      setMessage('Book returned. Thank you!');
      loadRecords();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>{auth.is_staff ? 'All Borrowings' : 'My Borrowings'}</h2>
      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && records.length === 0 && <p>No borrowing records yet.</p>}

      <div className="table-wrap">
        {records.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Book</th>
                {auth.is_staff && <th>Member</th>}
                <th>Borrowed</th>
                <th>Due</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>{r.book_title}<br /><small className="muted">{r.book_author}</small></td>
                  {auth.is_staff && <td>{r.username}</td>}
                  <td>{new Date(r.borrowed_at).toLocaleDateString()}</td>
                  <td>{r.due_date}</td>
                  <td>
                    {r.returned_at
                      ? <span className="badge badge-green">Returned</span>
                      : <span className="badge badge-orange">Borrowed</span>}
                  </td>
                  <td>
                    {!r.returned_at && r.username === auth.username && (
                      <button className="btn btn-small" onClick={() => handleReturn(r.id)}>
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}