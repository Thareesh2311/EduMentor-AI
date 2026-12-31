import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';

export default function TakeQuiz() {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get(`/quizzes/${id}`)
      .then((res) => setQuiz(res.data.quiz))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load quiz'))
      .finally(() => setLoading(false));
  }, [id]);

  const selectOption = (qIndex, oIndex) => {
    setAnswers({ ...answers, [qIndex]: oIndex });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        answers: quiz.questions.map((_, i) => ({
          questionIndex: i,
          selectedOptionIndex: answers[i] ?? -1,
        })),
      };
      const res = await api.post(`/quizzes/${id}/attempts`, payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit attempt');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (!quiz) return <div className="container"><div className="error">{error || 'Quiz not found'}</div></div>;

  if (result) {
    return (
      <div className="container">
        <h1>Quiz Result — {quiz.title}</h1>
        <div className="card">
          <h2>Score: {result.attempt.score} / {result.attempt.totalQuestions} ({result.attempt.percentage}%)</h2>
          <p>Topic: {quiz.subject} — {quiz.topic}</p>
          <h3>Breakdown</h3>
          {result.breakdown.map((b) => (
            <div className="question-card" key={b.questionIndex}>
              <strong>Q{b.questionIndex + 1}. {b.questionText}</strong>
              <ul>
                {b.options.map((opt, oi) => {
                  const isSelected = oi === b.selectedOptionIndex;
                  const isCorrect = oi === b.correctOptionIndex;
                  return (
                    <li key={oi}>
                      {opt}{' '}
                      {isCorrect && <span className="badge ok">Correct</span>}
                      {isSelected && !isCorrect && <span className="badge bad">Your answer</span>}
                      {isSelected && isCorrect && <span className="badge ok">Your answer</span>}
                    </li>
                  );
                })}
              </ul>
              <span className={`badge ${b.isCorrect ? 'ok' : 'bad'}`}>
                {b.isCorrect ? 'Correct' : 'Incorrect'}
              </span>
            </div>
          ))}
          <Link className="btn" to="/student/performance">View Performance</Link>{' '}
          <Link className="btn btn-secondary" to="/student/quizzes">Back to Quizzes</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>{quiz.title}</h1>
      <p className="muted">{quiz.subject} · {quiz.topic}</p>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        {quiz.questions.map((q) => (
          <div className="card" key={q.questionIndex}>
            <strong>Q{q.questionIndex + 1}. {q.questionText}</strong>
            <div style={{ marginTop: '0.75rem' }}>
              {q.options.map((opt, oi) => (
                <label key={oi} className="option-row">
                  <input
                    type="radio"
                    name={`q-${q.questionIndex}`}
                    checked={answers[q.questionIndex] === oi}
                    onChange={() => selectOption(q.questionIndex, oi)}
                  />{' '}
                  {opt}
                </label>
              ))}
            </div>
          </div>
        ))}
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Quiz'}
        </button>
      </form>
    </div>
  );
}