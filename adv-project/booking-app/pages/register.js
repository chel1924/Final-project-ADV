import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) router.replace('/dashboard');
    }
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setSuccess('Account created successfully! Redirecting to login...');
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-bg relative overflow-hidden">
      {/* Animated Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-20 animate-pulse"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80')"
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-blue-900/20 to-black"></div>
      
      {/* Floating Elements */}
      <div className="absolute top-20 right-20 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-bounce"></div>
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
      
      <div className="card w-full max-w-md relative z-10 backdrop-blur-sm bg-gray-900/90 border-2 border-purple-500/30 shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-purple-500/20 rounded-full mb-4 animate-pulse">
            <span className="text-5xl">🎉</span>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-blue-500 to-pink-500 bg-clip-text text-transparent mb-3">
            Join Us Today!
          </h1>
          <p className="text-gray-400 text-lg">Start your amazing journey with us</p>
        </div>
        
        {success && (
          <div className="mb-6 p-4 bg-green-500/20 border-2 border-green-500/50 rounded-xl text-green-400 text-center animate-bounce">
            <span className="mr-2">✅</span>
            {success}
          </div>
        )}
        
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border-2 border-red-500/50 rounded-xl text-red-400 text-center animate-shake">
            <span className="mr-2">⚠️</span>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-blue-300 mb-2 font-semibold flex items-center gap-2">
              <span>👤</span>
              <span>Full Name</span>
            </label>
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-blue-300 mb-2 font-semibold flex items-center gap-2">
              <span>📧</span>
              <span>Email Address</span>
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-blue-300 mb-2 font-semibold flex items-center gap-2">
              <span>🔒</span>
              <span>Password</span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              required
              minLength={6}
            />
            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
              <span>💡</span>
              <span>Minimum 6 characters</span>
            </p>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary w-full text-lg py-4 font-bold shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                <span>Creating account...</span>
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <span>✨</span>
                <span>Create Account</span>
              </span>
            )}
          </button>
        </form>
        
        <div className="mt-8 text-center">
          <p className="text-gray-400 mb-2">Already have an account?</p>
          <Link 
            href="/login" 
            className="inline-block text-blue-400 hover:text-blue-300 font-bold text-lg transition-all hover:scale-105"
          >
            Sign In Here 🚀
          </Link>
        </div>
      </div>
    </div>
  );
}