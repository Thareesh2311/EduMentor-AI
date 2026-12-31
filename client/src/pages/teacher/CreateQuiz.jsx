import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

const emptyQuestion = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
});

export default function CreateQuiz() {
  const [mode, setMode] = useState('manual');

  // Manual state
  const [form, setForm] = useState({
    title: '',
    subject: '',
    topic: '',
    description: '',
  });
  const [questions, setQuestions] = useState([emptyQuestion(), emptyQuestion()]);
  const [manualLoading, setManualLoading] = useState(false);
  const [manualError, setManualError] = useState('');
  const [manualSuccess, setManualSuccess] = useState('');

  // AI state
  const [materials, setMaterials] = useState([]);
  const [aiForm, setAiForm] = useState({
    materialId: '',
    title: '',
    subject: '',
    topic: '',
    numberOfQuestions: 5,
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState(null);

  useEffect(() => {
    api.get('/materials')
      .then((res) => setMaterials(res.data.materials || []))
      .catch(() => {});
  }, []);

  const updateQuestion = (idx, field, value) => {
    const copy = [...questions];
    copy[idx] = { ...copy[idx], [field]: value };
    setQuestions(copy);
  };

  const updateOption = (qIdx, oIdx, value) => {
    const copy = [...questions];
    const opts = [...copy[qIdx].options];
    opts[oIdx] = value;
    copy[qIdx] = { ...copy[qIdx], options: opts };
    setQuestions(copy);
  };

  const addQuestion = () => setQuestions([...questions, emptyQuestion()]);
  const removeQuestion = (idx) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const submitManual = async (e) => {
    e.preventDefault();
    setManualError('');
    setManualSuccess('');
    setManualLoading(true);
    try {
      const payload = {
        ...form,
        questions: questions.map((q) => ({
          questionText: q.questionText,
          options: q.options.filter((o) => o.trim()),
          correctOptionIndex: q.correctOptionIndex,
        })),
      };
      const res = await api.post('/quizzes', payload);
      setManualSuccess(`Quiz "${res.data.quiz.title}" created with ${res.data.quiz.questions.length} questions.`);
      setForm({ title: '', subject: '', topic: '', description: '' });
      setQuestions([emptyQuestion(), emptyQuestion()]);
    } catch (err) {
      setManualError(err.response?.data?.error || 'Failed to create quiz');
    } finally {
      setManualLoading(false);
    }
  };

  const submitAI = async (e) => {
    e.preventDefault();
    setAiError('');
    setAiResult(null);
    if (!aiForm.materialId) return setAiError('Select a material first');
    setAiLoading(true);
    try {
      const res = await api.post(`/materials/${aiForm.materialId}/generate-quiz`, {
        title: aiForm.title || undefined,
        subject: aiForm.subject || undefined,
        topic: aiForm.topic || undefined,
        numberOfQuestions: Number(aiForm.numberOfQuestions),
      });
      setAiResult(res.data);
    } catch (err) {
      setAiError(err.response?.data?.error || 'AI quiz generation failed');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="row-between">
        <h1>Create Quiz</h1>
        <Link className="btn btn-secondary" to="/teacher">Back to Dashboard</Link>
      </div>

      <div className="tabs">
        <button className={mode === 'manual' ? 'active' : ''} onClick={() => setMode('manual')}>
          Manual Builder
        </button>
        <button className={mode === 'ai' ? 'active' : ''} onClick={() => setMode('ai')}>
          Generate with AI from Material
        </button>
      </div>

      {mode === 'manual' && (
        <div className="card">
          <form onSubmit={submitManual}>
            <div className="form-group"><label>Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
            <div className="form-group"><label>Subject</label><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></div>
            <div className="form-group"><label>Topic</label><input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} required /></div>
            <div className="form-group"><label>Description (optional)</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>

            <h3>Questions</h3>
            {questions.map((q, qIdx) => (
              <div className="question-card" key={qIdx}>
                <div className="row-between">
                  <strong>Question {qIdx + 1}</strong>
                  {questions.length > 1 && (
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => removeQuestion(qIdx)}>Remove</button>
                  )}
                </div>
                <div className="form-group">
                  <label>Question text</label>
                  <input value={q.questionText} onChange={(e) => updateQuestion(qIdx, 'questionText', e.target.value)} required />
                </div>
                {q.options.map((opt, oIdx) => (
                  <div className="form-group" key={oIdx}>
                    <label>
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={q.correctOptionIndex === oIdx}
                        onChange={() => updateQuestion(qIdx, 'correctOptionIndex', oIdx)}
                      />{' '}
                      Option {oIdx + 1} {q.correctOptionIndex === oIdx ? '(correct)' : ''}
                    </label>
                    <input value={opt} onChange={(e) => updateOption(qIdx, oIdx, e.target.value)} required />
                  </div>
                ))}
              </div>
            ))}
            <button type="button" className="btn btn-secondary" onClick={addQuestion}>+ Add Question</button>
            <hr />
            {manualError && <div className="error">{manualError}</div>}
            {manualSuccess && <div className="success">{manualSuccess}</div>}
            <button className="btn" type="submit" disabled={manualLoading}>
              {manualLoading ? 'Creating...' : 'Create Quiz'}
            </button>
          </form>
        </div>
      )}

      {mode === 'ai' && (
        <div className="card">
          <p>Generate a quiz automatically from an uploaded PDF using the configured LLM (or local fallback if no API key is set).</p>
          <form onSubmit={submitAI}>
            <div className="form-group">
              <label>Study Material</label>
              <select value={aiForm.materialId} onChange={(e) => setAiForm({ ...aiForm, materialId: e.target.value })} required>
                <option value="">-- Select material --</option>
                {materials.map((m) => (
                  <option key={m._id} value={m._id}>{m.title} ({m.subject})</option>
                ))}
              </select>
            </div>
            <div className="form-group"><label>Quiz Title (optional)</label><input value={aiForm.title} onChange={(e) => setAiForm({ ...aiForm, title: e.target.value })} placeholder="Auto from material title" /></div>
            <div className="form-group"><label>Subject (optional)</label><input value={aiForm.subject} onChange={(e) => setAiForm({ ...aiForm, subject: e.target.value })} /></div>
            <div className="form-group"><label>Topic (optional)</label><input value={aiForm.topic} onChange={(e) => setAiForm({ ...aiForm, topic: e.target.value })} placeholder="e.g. Variables" /></div>
            <div className="form-group"><label>Number of Questions (2–10)</label><input type="number" min={2} max={10} value={aiForm.numberOfQuestions} onChange={(e) => setAiForm({ ...aiForm, numberOfQuestions: e.target.value })} /></div>
            {aiError && <div className="error">{aiError}</div>}
            <button className="btn" type="submit" disabled={aiLoading}>
              {aiLoading ? 'Generating...' : 'Generate Quiz with AI'}
            </button>
          </form>

          {aiResult && (
            <div style={{ marginTop: '1.5rem' }}>
              <div className="success">
                Quiz created: <strong>{aiResult.quiz.title}</strong> — {aiResult.quiz.questions.length} questions.
                Source: <span className="badge ok">{aiResult.source}</span> ({aiResult.provider})
              </div>
              {aiResult.warning && <div className="info">{aiResult.warning}</div>}
              <h3>Generated Questions</h3>
              {aiResult.quiz.questions.map((q, i) => (
                <div className="question-card" key={i}>
                  <strong>Q{i + 1}. {q.questionText}</strong>
                  <ul>
                    {q.options.map((o, oi) => (
                      <li key={oi}>
                        {o} {oi === q.correctOptionIndex ? <span className="badge ok">Correct</span> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link className="btn" to="/teacher">Back to Dashboard</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}