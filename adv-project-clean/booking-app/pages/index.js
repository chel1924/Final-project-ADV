import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function Home() {
  const [rooms, setRooms] = useState([]);
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        // If already logged in, redirect to dashboard
        router.push('/dashboard');
      } else {
        // If not logged in, show sign up first, then login
        setIsLogin(false); // Start with sign up
      }
    }
  }, [router]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin ? { email, password } : { name, email, password };
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      
      if (res.ok) {
        if (isLogin && data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          setUser(data.user);
          router.push('/dashboard');
        } else if (!isLogin) {
          // Registration successful, switch to login form automatically
          setError('');
          setIsLogin(true);
          setName('');
          setPassword('');
          // Keep email for convenience - user can login immediately
        }
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex bg-black">
      {/* Left side: Hero with Image */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-blue-900 via-blue-800 to-black relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80')"
          }}
        />
        <div className="relative z-10 flex flex-col items-center justify-center p-12 text-white text-center">
          <div className="mb-8">
            <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
              Escape to Paradise
            </h1>
            <p className="text-2xl mb-4 text-blue-200">Your Dream Stay Awaits</p>
            <p className="text-lg text-gray-300 max-w-md">
              Discover luxurious rooms and unforgettable experiences at Summer Suites. 
              Where comfort meets elegance.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-blue-500/30">
              <div className="text-3xl mb-2">⭐</div>
              <div className="text-sm">5-Star Rating</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-blue-500/30">
              <div className="text-3xl mb-2">🏖️</div>
              <div className="text-sm">Beach Access</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-blue-500/30">
              <div className="text-3xl mb-2">🍽️</div>
              <div className="text-sm">Fine Dining</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Right side: Login/Register */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-black p-8">
        <div className="card w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-blue-500/20 rounded-full mb-4">
              <span className="text-5xl">{isLogin ? '✨' : '🎉'}</span>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-2">
              {isLogin ? 'Welcome Back!' : 'Join Us Today!'}
            </h1>
            <p className="text-gray-400 text-lg">
              {isLogin ? 'Sign in to continue your journey' : 'Start your amazing journey with us'}
            </p>
          </div>
          
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 text-center">
              {error}
            </div>
          )}
          
          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-blue-300 mb-2 font-medium">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-blue-300 mb-2 font-medium">Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-blue-300 mb-2 font-medium">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full text-lg py-4">
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-gray-400">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              <button 
                type="button" 
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }} 
                className="text-blue-400 hover:text-blue-300 ml-2 font-semibold transition-colors"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}