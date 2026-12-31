import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function StudentPerformance() {
  const [attempts, setAttempts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [advice, setAdvice] = useState(null);
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [adviceError, setAdviceError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [aRes, sRes] = await Promise.all([
          api.get('/attempts/my'),
          api.get('/attempts/summary'),
        ]);
        setAttempts(aRes.data.attempts || []);
        setSummary(sRes.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load performance');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getAdvice = async () => {
    setAdviceError('');
    setAdvice(null);
    setAdviceLoading(true);
    try {
      const res = await api.get('/attempts/ai-advice');
      setAdvice(res.data);
    } catch (err) {
      setAdviceError(err.response?.data?.error || 'Failed to generate AI advice');
    } finally {
      setAdviceLoading(false);
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <h1>My Performance</h1>
      {error && <div className="error">{error}</div>}

      {summary && (
        <>
          <div className="grid">
            <div className="stat"><div className="label">Total Attempts</div><div className="value">{summary.totalAttempts}</div></div>
            <div className="stat"><div className="label">Weak Topics</div><div className="value">{summary.weakTopics?.length || 0}</div></div>
          </div>

          <div className="card">
            <h2>Topic-wise Performance</h2>
            {summary.topics?.length === 0 ? (
              <p>No attempts yet.</p>
            ) : (
              <table>
                <thead>
                  <tr><th>Subject</th><th>Topic</th><th>Attempts</th><th>Average</th></tr>
                </thead>
                <tbody>
                  {summary.topics.map((t, i) => (
                    <tr key={i}>
                      <td>{t.subject}</td>
                      <td>{t.topic}</td>
                      <td>{t.attempts}</td>
                      <td>
                        <span className={`badge ${t.averagePercentage >= 60 ? 'ok' : 'bad'}`}>
                          {t.averagePercentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <h2>Weak Topics &amp; Recommendations</h2>
            {summary.weakTopics?.length === 0 ? (
              <p>No weak topics detected.</p>
            ) : (
              summary.weakTopics.map((t, i) => (
                <div className="info" key={i}>
                  <strong>{t.topic}</strong> ({t.subject}) — average {t.averagePercentage}%
                </div>
              ))
            )}
            {summary.recommendations?.map((r, i) => (
              <p key={i}>• {r.message}</p>
            ))}
          </div>

          <div className="card">
            <div className="row-between">
              <h2>AI Study Plan</h2>
              <button className="btn" onClick={getAdvice} disabled={adviceLoading}>
                {adviceLoading ? 'Generating...' : 'Generate AI Study Plan'}
              </button>
            </div>
            {adviceError && <div className="error">{adviceError}</div>}
            {advice && (
              <div className="success" style={{ whiteSpace: 'pre-wrap' }}>
                {advice.advice}
                <div style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>
                  Source: <span className={`badge ${advice.source === 'llm' ? 'ok' : 'warn'}`}>{advice.source}</span>{' '}
                  ({advice.provider})
                </div>
                {advice.warning && <div className="info">{advice.warning}</div>}
              </div>
            )}
          </div>
        </>
      )}

      <div className="card">
        <h2>Attempt History</h2>
        {attempts.length === 0 ? (
          <p>No attempts yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Quiz</th><th>Subject</th><th>Topic</th><th>Score</th><th>Percentage</th><th>Date</th></tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a._id}>
                  <td>{a.quiz?.title || 'Quiz'}</td>
                  <td>{a.quiz?.subject || '-'}</td>
                  <td>{a.quiz?.topic || '-'}</td>
                  <td>{a.score}/{a.totalQuestions}</td>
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