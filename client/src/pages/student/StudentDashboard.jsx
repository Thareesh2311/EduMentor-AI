import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  return (
    <div className="container">
      <h1>Student Dashboard</h1>
      <p>Welcome, {user.name}. Features coming next.</p>
    </div>
  );
}