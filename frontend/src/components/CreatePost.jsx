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
    e.target.value = ''; // allow picking the same file again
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
    <form className="card" onSubmit={submit}>
      <textarea rows="3" placeholder="What's on your mind?" value={text} onChange={(e) => setText(e.target.value)} />
      {image && (
        <div>
          <img className="post-image" src={image} alt="Selected upload" />
          <button type="button" onClick={() => setImage('')}>Remove photo</button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      <div className="row">
        <label className="file">
          Add photo
          <input type="file" accept="image/*" onChange={pickImage} />
        </label>
        <button className="primary" disabled={busy || (!text.trim() && !image)}>
          {busy ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  );
}
