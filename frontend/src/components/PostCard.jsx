import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

// "4 minutes ago" style time
const timeAgo = (date) => {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(date)) / 1000));
  const units = [['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, size] of units) {
    const n = Math.floor(seconds / size);
    if (n >= 1) return `${n} ${name}${n > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

export default function PostCard({ post, onChange }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [liking, setLiking] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const liked = post.likes.some((l) => l.user === user?.id);

  const like = async () => {
    if (!user) return navigate('/login');
    if (liking) return;
    setLiking(true);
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
      setLiking(false);
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (sending) return;
    setSending(true);
    setError('');
    try {
      const res = await api.post(`/posts/${post._id}/comment`, { text: comment });
      onChange(res.data);
      setComment('');
    } catch {
      setError('Comment was not saved. Try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <article className="pc-card">
      <header className="pc-header">
        <span className="pc-avatar">{post.username[0].toUpperCase()}</span>
        <div>
          <div className="pc-name">{post.username}</div>
          <div className="pc-meta">@{post.username.toLowerCase().replace(/\s+/g, '')}</div>
          <div className="pc-meta pc-time">{timeAgo(post.createdAt)}</div>
        </div>
      </header>

      {post.text && <p className="pc-text">{post.text}</p>}
      {post.imageUrl && (
        <img className="pc-image" src={post.imageUrl} alt={`Posted by ${post.username}`} loading="lazy" />
      )}

      {post.likes.length > 0 && (
        <p className="pc-meta">Liked by {post.likes.map((l) => l.username).join(', ')}</p>
      )}

      <div className="pc-actions">
        <button className={liked ? 'pc-action pc-liked' : 'pc-action'} onClick={like} aria-pressed={liked} aria-label="Like">
          <span className="pc-icon">{liked ? '♥' : '♡'}</span> {post.likes.length}
        </button>
        <button className="pc-action" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Comments">
          <span className="pc-icon">💬</span> {post.comments.length}
        </button>
      </div>

      {error && <p className="pc-error">{error}</p>}

      {open && (
        <div>
          {post.comments.map((c) => (
            <p key={c._id} className="pc-comment"><strong>{c.username}</strong> {c.text}</p>
          ))}
          <form className="pc-form" onSubmit={addComment}>
            <input placeholder="Write a comment" aria-label="Comment" value={comment} onChange={(e) => setComment(e.target.value)} />
            <button disabled={sending || !comment.trim()}>Send</button>
          </form>
        </div>
      )}
    </article>
  );
}