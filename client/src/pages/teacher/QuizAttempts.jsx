import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';

export default function QuizAttempts() {
  const { id } = useParams();
  const [attempts, setAttempts] = useState([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [attemptRes, quizRes] = await Promise.all([
          api.get(`/quizzes/${id}/attempts`),
          api.get(`/quizzes/${id}`),
        ]);
        setAttempts(attemptRes.data.attempts || []);
        setQuizTitle(quizRes.data.quiz?.title || 'Quiz');
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load attempts');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <div className="row-between">
        <h1>Attempts — {quizTitle}</h1>
        <Link className="btn btn-secondary" to="/teacher">Back to Dashboard</Link>
      </div>
      {error && <div className="error">{error}</div>}
      <div className="card">
        {attempts.length === 0 ? (
          <p>No student attempts yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student</th><th>Email</th><th>Score</th><th>Percentage</th><th>Submitted At</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a._id}>
                  <td>{a.student?.name || '-'}</td>
                  <td>{a.student?.email || '-'}</td>
                  <td>{a.score} / {a.totalQuestions}</td>
                  <td>
                    <span className={`badge ${a.percentage >= 60 ? 'ok' : 'bad'}`}>{a.percentage}%</span>
                  </td>
                  <td>{new Date(a.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}