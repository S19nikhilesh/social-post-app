import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function PostCard({ post, onChange }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const liked = post.likes.some((l) => l.user === user?.id);

  const like = async () => {
    if (!user) return navigate('/login');
    if (busy) return;
    setBusy(true);
    setError('');
    // Optimistic update: show the change before the server replies
    const likes = liked
      ? post.likes.filter((l) => l.user !== user.id)
      : [...post.likes, { user: user.id, username: user.username }];
    onChange({ ...post, likes });
    try {
      const res = await api.post(`/posts/${post._id}/like`);
      onChange(res.data);
    } catch {
      onChange(post); // roll back
      setError('Like was not saved. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setError('');
    try {
      const res = await api.post(`/posts/${post._id}/comment`, { text: comment });
      onChange(res.data);
      setComment('');
    } catch {
      setError('Comment was not saved. Try again.');
    }
  };

  return (
    <article className="card">
      <div className="author">
        <span className="avatar">{post.username[0].toUpperCase()}</span>
        <div>
          <strong>{post.username}</strong>
          <div className="muted">{new Date(post.createdAt).toLocaleString()}</div>
        </div>
      </div>
      {post.text && <p className="text">{post.text}</p>}
      {post.imageUrl && <img className="post-image" src={post.imageUrl} alt={`Posted by ${post.username}`} loading="lazy" />}
      {post.likes.length > 0 && (
        <p className="muted">Liked by {post.likes.map((l) => l.username).join(', ')}</p>
      )}
      <div className="row actions">
        <button className={liked ? 'liked' : ''} onClick={like} aria-pressed={liked}>
          {liked ? '♥' : '♡'} {post.likes.length} Like
        </button>
        <button onClick={() => setOpen(!open)} aria-expanded={open}>
          💬 {post.comments.length} Comment
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      {open && (
        <div>
          {post.comments.map((c) => (
            <p key={c._id} className="comment"><strong>{c.username}</strong> {c.text}</p>
          ))}
          <form className="row" onSubmit={addComment}>
            <input placeholder="Write a comment" value={comment} onChange={(e) => setComment(e.target.value)} />
            <button className="primary" disabled={!comment.trim()}>Send</button>
          </form>
        </div>
      )}
    </article>
  );
}
