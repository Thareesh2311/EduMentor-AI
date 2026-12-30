import { useAuth } from '../../context/AuthContext';

export default function TeacherDashboard() {
  const { user } = useAuth();
  return (
    <div className="container">
      <h1>Teacher Dashboard</h1>
      <p>Welcome, {user.name}. Features coming next.</p>
    </div>
  );
}