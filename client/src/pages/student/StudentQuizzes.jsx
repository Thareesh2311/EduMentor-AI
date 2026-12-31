import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

export default function StudentQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/quizzes')
      .then((res) => setQuizzes(res.data.quizzes || []))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load quizzes'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <h1>Available Quizzes</h1>
      {error && <div className="error">{error}</div>}
      {quizzes.length === 0 ? (
        <div className="card"><p>No quizzes available yet.</p></div>
      ) : (
        quizzes.map((q) => (
          <div className="card row-between" key={q._id}>
            <div>
              <h3>{q.title}</h3>
              <p className="muted">
                Subject: <strong>{q.subject}</strong> · Topic: <strong>{q.topic}</strong> · {q.questions?.length} questions
              </p>
              {q.description && <p>{q.description}</p>}
            </div>
            <Link className="btn" to={`/student/quizzes/${q._id}`}>Take Quiz</Link>
          </div>
        ))
      )}
    </div>
  );
}