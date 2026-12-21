import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

const tabs = ['All Post', 'Most Liked', 'Most Commented'];

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [tab, setTab] = useState(tabs[0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    api
      .get(`/posts?page=${page}&limit=10`)
      .then((res) => {
        if (ignore) return;
        // Skip posts already shown (new posts shift the pages)
        setPosts((prev) => {
          const seen = new Set(prev.map((p) => p._id));
          return [...prev, ...res.data.posts.filter((p) => !seen.has(p._id))];
        });
        setTotalPages(res.data.totalPages);
      })
      .catch(() => !ignore && setError('Could not load posts. Refresh to try again.'))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [page]);

  const addPost = (post) => setPosts((prev) => [post, ...prev]);
  const updatePost = (post) => setPosts((prev) => prev.map((p) => (p._id === post._id ? post : p)));

  // Sorts the posts loaded so far; "All Post" keeps newest first
  const shown = [...posts];
  if (tab === 'Most Liked') shown.sort((a, b) => b.likes.length - a.likes.length);
  if (tab === 'Most Commented') shown.sort((a, b) => b.comments.length - a.comments.length);

  return (
    <>
      {user && <CreatePost onCreated={addPost} />}

      <div className="tabs">
        {tabs.map((t) => (
          <button key={t} className={t === tab ? 'tab tab-active' : 'tab'} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {shown.map((post) => (
        <PostCard key={post._id} post={post} onChange={updatePost} />
      ))}

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading posts…</p>}
      {!loading && !error && posts.length === 0 && <p className="muted">No posts yet. Write the first one.</p>}
      {!loading && page < totalPages && (
        <button className="primary" onClick={() => { setLoading(true); setPage(page + 1); }}>
          Load more
        </button>
      )}
    </>
  );
}