import { useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';
import UploadMaterial from './UploadMaterial';
import CreateQuiz from './CreateQuiz';
import QuizAttempts from './QuizAttempts';

function TeacherOverview() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes, qRes] = await Promise.all([
        api.get('/materials'),
        api.get('/quizzes'),
      ]);
      setMaterials(mRes.data.materials || []);
      setQuizzes(qRes.data.quizzes || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Delete this material?')) return;
    try {
      await api.delete(`/materials/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <div className="row-between">
        <h1>Teacher Dashboard</h1>
        <div>
          <Link className="btn" to="/teacher/upload">Upload Material</Link>{' '}
          <Link className="btn" to="/teacher/create-quiz">Create Quiz</Link>
        </div>
      </div>
      <p>Welcome, {user.name}.</p>
      {error && <div className="error">{error}</div>}

      <div className="grid">
        <div className="stat"><div className="label">Materials</div><div className="value">{materials.length}</div></div>
        <div className="stat"><div className="label">Quizzes</div><div className="value">{quizzes.length}</div></div>
      </div>

      <div className="card">
        <h2>Uploaded Materials</h2>
        {materials.length === 0 ? (
          <p>No materials uploaded yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Title</th><th>Subject</th><th>Uploaded By</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {materials.map((m) => (
                <tr key={m._id}>
                  <td>{m.title}</td>
                  <td>{m.subject}</td>
                  <td>{m.uploadedBy?.name || '-'}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteMaterial(m._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Quizzes</h2>
        {quizzes.length === 0 ? (
          <p>No quizzes created yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Title</th><th>Subject</th><th>Topic</th><th>Questions</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {quizzes.map((q) => (
                <tr key={q._id}>
                  <td>{q.title}</td>
                  <td>{q.subject}</td>
                  <td>{q.topic}</td>
                  <td>{q.questions?.length}</td>
                  <td>
                    <Link className="btn btn-sm" to={`/teacher/quiz/${q._id}/attempts`}>
                      View Attempts
                    </Link>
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

export default function TeacherDashboard() {
  return (
    <Routes>
      <Route index element={<TeacherOverview />} />
      <Route path="upload" element={<UploadMaterial />} />
      <Route path="create-quiz" element={<CreateQuiz />} />
      <Route path="quiz/:id/attempts" element={<QuizAttempts />} />
    </Routes>
  );
}