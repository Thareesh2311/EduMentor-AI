import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function StudentMaterials() {
  const [materials, setMaterials] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeAsk, setActiveAsk] = useState(null);
  const [question, setQuestion] = useState('');
  const [askLoading, setAskLoading] = useState(false);
  const [askResult, setAskResult] = useState(null);
  const [askError, setAskError] = useState('');

  const load = async (searchVal = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/materials', {
        params: searchVal ? { search: searchVal } : {},
      });
      setMaterials(res.data.materials || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(search);
  };

  const download = async (material) => {
    try {
      const res = await api.get(`/materials/${material._id}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = material.originalName || 'material.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.error || 'Download failed');
    }
  };

  const openAsk = (id) => {
    setActiveAsk(id);
    setQuestion('');
    setAskResult(null);
    setAskError('');
  };

  const submitAsk = async (e, id) => {
    e.preventDefault();
    setAskError('');
    setAskResult(null);
    if (!question.trim()) return setAskError('Type a question first');
    setAskLoading(true);
    try {
      const res = await api.post(`/materials/${id}/ask`, { question });
      setAskResult(res.data);
    } catch (err) {
      setAskError(err.response?.data?.error || 'AI request failed');
    } finally {
      setAskLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Study Materials</h1>
      <form onSubmit={handleSearch} className="row-between" style={{ marginBottom: '1rem' }}>
        <input
          style={{ maxWidth: 320 }}
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn" type="submit">Search</button>
      </form>

      {error && <div className="error">{error}</div>}
      {loading ? (
        <p>Loading...</p>
      ) : materials.length === 0 ? (
        <div className="card"><p>No materials available.</p></div>
      ) : (
        materials.map((m) => (
          <div className="card" key={m._id}>
            <div className="row-between">
              <div>
                <h3>{m.title}</h3>
                <p className="muted">
                  Subject: <strong>{m.subject}</strong> · Uploaded by {m.uploadedBy?.name || 'Teacher'}
                </p>
                {m.description && <p>{m.description}</p>}
              </div>
              <div>
                <button className="btn" onClick={() => download(m)}>Download PDF</button>{' '}
                <button className="btn btn-secondary" onClick={() => openAsk(m._id)}>Ask AI about PDF</button>
              </div>
            </div>

            {activeAsk === m._id && (
              <div className="ai-box">
                <form onSubmit={(e) => submitAsk(e, m._id)}>
                  <div className="form-group">
                    <label>Ask a question about this PDF</label>
                    <input
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="e.g. What is a variable?"
                    />
                  </div>
                  {askError && <div className="error">{askError}</div>}
                  <button className="btn" type="submit" disabled={askLoading}>
                    {askLoading ? 'Thinking...' : 'Ask AI'}
                  </button>
                </form>
                {askResult && (
                  <div className="success" style={{ marginTop: '1rem' }}>
                    <div><strong>Answer:</strong> {askResult.answer}</div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                      Source: <span className={`badge ${askResult.source === 'llm' ? 'ok' : 'warn'}`}>{askResult.source}</span>{' '}
                      ({askResult.provider})
                    </div>
                    {askResult.warning && <div className="info">{askResult.warning}</div>}
                  </div>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}