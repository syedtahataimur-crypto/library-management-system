import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Books from './pages/Books.jsx';
import BookForm from './pages/BookForm.jsx';
import MyBorrowings from './pages/MyBorrowings.jsx';

function NotFound() {
  return (
    <div className="card form-card">
      <h2>404 - Page Not Found</h2>
      <Link to="/">Go back home</Link>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><Books /></ProtectedRoute>} />
          <Route path="/my-borrowings" element={<ProtectedRoute><MyBorrowings /></ProtectedRoute>} />
          <Route path="/books/new" element={<ProtectedRoute staffOnly><BookForm /></ProtectedRoute>} />
          <Route path="/books/:id/edit" element={<ProtectedRoute staffOnly><BookForm /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}