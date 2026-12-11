import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">📚 Library System</Link>
      <div className="nav-links">
        {auth ? (
          <>
            <Link to="/">Books</Link>
            <Link to="/my-borrowings">My Borrowings</Link>
            {auth.is_staff && <Link to="/books/new">Add Book</Link>}
            <span className="nav-user">Hi, {auth.username}</span>
            <button className="btn btn-small btn-light" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}