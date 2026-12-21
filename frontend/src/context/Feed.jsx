import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Append a page, skipping posts already shown (new posts shift the pages)
  const addPage = (data) => {
    setPosts((prev) => {
      const seen = new Set(prev.map((p) => p._id));
      return [...prev, ...data.posts.filter((p) => !seen.has(p._id))];
    });
    setTotalPages(data.totalPages);
  };

  useEffect(() => {
    let ignore = false;
    api
      .get(`/posts?page=${page}&limit=10`)
      .then((res) => !ignore && addPage(res.data))
      .catch(() => !ignore && setError('Could not load posts. Refresh to try again.'))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [page]);

  const addPost = (post) => setPosts((prev) => [post, ...prev]);
  const updatePost = (post) => setPosts((prev) => prev.map((p) => (p._id === post._id ? post : p)));

  return (
    <>
      {user && <CreatePost onCreated={addPost} />}
      {posts.map((post) => (
        <PostCard key={post._id} post={post} onChange={updatePost} />
      ))}
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading posts… (the first load can take a minute)</p>}
      {!loading && !error && posts.length === 0 && <p className="muted">No posts yet. Write the first one.</p>}
      {!loading && page < totalPages && (
        <button className="primary" onClick={() => { setLoading(true); setPage(page + 1); }}>
          Load more
        </button>
      )}
    </>
  );
}
