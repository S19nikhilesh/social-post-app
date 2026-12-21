import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Feed from './pages/Feed';

function App() {
  const { user, logout } = useAuth();

  return (
    <BrowserRouter>
      <header className="navbar">
        <Link to="/" className="brand">Social</Link>
        {user ? (
          <div className="nav-user">
            <span>{user.username}</span>
            <button onClick={logout}>Log out</button>
          </div>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/login" element={user ? <Navigate to="/" /> : <AuthPage key="login" />} />
          <Route path="/signup" element={user ? <Navigate to="/" /> : <AuthPage key="signup" isSignup />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;