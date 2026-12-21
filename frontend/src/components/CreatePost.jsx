import { useState } from 'react';
import api from '../api/client';
import { compressImage } from '../utils/image';

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pickImage = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // allows picking the same file again
    if (!file) return;
    try {
      setImage(await compressImage(file));
      setError('');
    } catch {
      setError('That file could not be read as an image.');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.post('/posts', { text, imageUrl: image });
      onCreated(res.data);
      setText('');
      setImage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not publish the post.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="cp-card" onSubmit={submit}>
      <h2 className="cp-title">Create Post</h2>

      <textarea
        className="cp-input"
        rows="3"
        placeholder="What's on your mind?"
        aria-label="Post text"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {image && (
        <div className="cp-preview">
          <img src={image} alt="Selected upload" />
          <button type="button" onClick={() => setImage('')} aria-label="Remove photo">✕</button>
        </div>
      )}

      {error && <p className="cp-error">{error}</p>}

      <div className="cp-footer">
        <label className="cp-camera" title="Add photo">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
          <input type="file" accept="image/*" onChange={pickImage} aria-label="Add photo" />
        </label>

        <button className="cp-submit" disabled={busy || (!text.trim() && !image)}>
          ➤ {busy ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  );
}