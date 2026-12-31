import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';

export default function UploadMaterial() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', subject: '', description: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!file) return setError('Please select a PDF file');

    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', form.title);
    fd.append('subject', form.subject);
    fd.append('description', form.description);

    setLoading(true);
    try {
      const res = await api.post('/materials', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess(`Uploaded "${res.data.material.title}" successfully.`);
      setForm({ title: '', subject: '', description: '' });
      setFile(null);
      e.target.reset();
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Upload Study Material</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Subject</label>
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Description (optional)</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label>PDF File (max 10MB)</label>
            <input type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files[0])} required />
          </div>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          <div style={{ marginTop: '1rem' }}>
            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload Material'}
            </button>{' '}
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/teacher')}>
              Back to Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}