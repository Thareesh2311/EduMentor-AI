import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">EduMentor AI</div>
      <div className="nav-links">
        {user.role === 'student' && (
          <>
            <Link to="/student">Dashboard</Link>
            <Link to="/student/materials">Materials</Link>
            <Link to="/student/quizzes">Quizzes</Link>
            <Link to="/student/performance">Performance</Link>
          </>
        )}
        {user.role === 'teacher' && (
          <>
            <Link to="/teacher">Dashboard</Link>
            <Link to="/teacher/upload">Upload Material</Link>
            <Link to="/teacher/create-quiz">Create Quiz</Link>
          </>
        )}
        <span className="nav-user">{user.name} ({user.role})</span>
        <button className="btn btn-sm" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}