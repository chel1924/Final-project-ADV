'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Layout({ children }) {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };

  // 🔓 NOT LOGGED IN
  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white">
        <nav className="flex justify-between items-center p-6 bg-gray-900 border-b border-gray-800 shadow-lg">
          <Link href="/" className="text-3xl font-bold text-blue-400 flex items-center gap-2">
            <span className="text-4xl">🏨</span>
            <span>Summer Suites</span>
          </Link>

          <div className="flex space-x-4">
            <Link href="/login" className="btn-secondary text-sm py-2 px-4">
              Login
            </Link>
            <Link href="/register" className="btn-primary text-sm py-2 px-4">
              Sign Up
            </Link>
          </div>
        </nav>

        <main className="p-6">{children}</main>
      </div>
    );
  }

  // 🔐 LOGGED IN
  return (
    <div className="bg-black text-white">
      <div className="flex min-h-screen">
        {/* SIDEBAR */}
        <aside className="w-64 bg-gray-900 p-6 border-r-2 border-blue-500/30 shadow-2xl sticky top-0 h-screen overflow-y-auto">
          <div className="mb-6 pb-4 border-b border-gray-800">
            <Link href="/dashboard" className="flex items-center gap-2 mb-6">
              <span className="text-3xl">🏨</span>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Summer Suites
              </h1>
            </Link>

            <div className="flex items-center">
              <img
                src={
                  user.profile_image ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    user.name
                  )}&background=2563eb&color=fff&size=128`
                }
                alt="Profile"
                className="w-14 h-14 rounded-full mr-3 border-2 border-blue-500 object-cover"
              />

              <div className="min-w-0">
                <h2 className="text-base font-bold text-blue-400 truncate">
                  {user.name}
                </h2>
                <p className="text-xs text-gray-400 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

          {/* NAV */}
          <nav className="space-y-3">
            <Link
              href="/dashboard"
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                pathname === '/dashboard'
                  ? 'bg-blue-600/30 border-blue-500/50 text-blue-400'
                  : 'bg-gray-800 hover:bg-blue-600/20'
              }`}
            >
              🏠 Home
            </Link>

            <Link
              href="/profile"
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                pathname === '/profile'
                  ? 'bg-blue-600/30 border-blue-500/50 text-blue-400'
                  : 'bg-gray-800 hover:bg-blue-600/20'
              }`}
            >
              👤 Profile
            </Link>

            <Link
              href="/payment"
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                pathname === '/payment'
                  ? 'bg-blue-600/30 border-blue-500/50 text-blue-400'
                  : 'bg-gray-800 hover:bg-blue-600/20'
              }`}
            >
              💳 Payment
            </Link>


            <Link
              href="/bookings"
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                pathname === '/bookings'
                  ? 'bg-blue-600/30 border-blue-500/50 text-blue-400'
                  : 'bg-gray-800 hover:bg-blue-600/20'
              }`}
            >
              📅 Bookings
            </Link>
            
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-red-600/20 text-red-400 mt-6"
            >
              🚪 Sign Out
            </button>
          </nav>
        </aside>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-6 bg-gradient-to-br from-black via-gray-900 to-black">
          {children}
        </main>
      </div>
    </div>
  );
}