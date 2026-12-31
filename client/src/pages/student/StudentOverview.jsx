import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';

export default function StudentOverview() {
  const { user } = useAuth();
  const [data, setData] = useState({ materials: 0, quizzes: 0, attempts: 0, weakTopics: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [mRes, qRes, sRes] = await Promise.all([
          api.get('/materials'),
          api.get('/quizzes'),
          api.get('/attempts/summary'),
        ]);
        setData({
          materials: mRes.data.count || 0,
          quizzes: qRes.data.count || 0,
          attempts: sRes.data.totalAttempts || 0,
          weakTopics: sRes.data.weakTopics || [],
        });
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <h1>Student Dashboard</h1>
      <p>Welcome, {user.name}.</p>
      {error && <div className="error">{error}</div>}

      <div className="grid">
        <div className="stat"><div className="label">Materials</div><div className="value">{data.materials}</div></div>
        <div className="stat"><div className="label">Quizzes</div><div className="value">{data.quizzes}</div></div>
        <div className="stat"><div className="label">Attempts</div><div className="value">{data.attempts}</div></div>
        <div className="stat"><div className="label">Weak Topics</div><div className="value">{data.weakTopics.length}</div></div>
      </div>

      <div className="card">
        <h2>Quick Actions</h2>
        <Link className="btn" to="/student/materials">Study Materials &amp; Ask AI</Link>{' '}
        <Link className="btn" to="/student/quizzes">Take Quizzes</Link>{' '}
        <Link className="btn" to="/student/performance">My Performance</Link>
      </div>

      {data.weakTopics.length > 0 && (
        <div className="card">
          <h2>Weak Topics to Improve</h2>
          {data.weakTopics.map((t, i) => (
            <div key={i} className="info">
              <strong>{t.topic}</strong> ({t.subject}) — average {t.averagePercentage}%
            </div>
          ))}
        </div>
      )}
    </div>
  );
}