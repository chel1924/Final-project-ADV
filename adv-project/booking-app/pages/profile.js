import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const [profilePicPreview, setProfilePicPreview] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      if (!token || !userData) {
        router.push('/login');
        return;
      }
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setName(parsedUser.name || '');
        setEmail(parsedUser.email || '');
        setProfilePic(parsedUser.profile_image || '');
        setProfilePicPreview(parsedUser.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(parsedUser.name)}&background=2563eb&color=fff&size=200`);
        setLoading(false);
        
        // Fetch booking history
        if (parsedUser.id) {
          fetch(`/api/bookings?userId=${parsedUser.id}`)
            .then(res => res.json())
            .then(data => {
              setBookings(data.slice(0, 5)); // Show last 5 bookings
            })
            .catch(err => console.error('Failed to fetch bookings:', err));
        }
      } catch (e) {
        console.error('Failed to parse user data:', e);
        router.push('/login');
      }
    }
  }, [router]);

  const handlePicChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Image size should be less than 5MB' });
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target.result;
        setProfilePicPreview(result);
        setProfilePic(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      setMessage({ type: 'error', text: 'Name is required' });
      return;
    }
    
    setSaving(true);
    setMessage({ type: '', text: '' });
    
    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: user.id, 
          name: name.trim(),
          profileImage: profilePic || undefined
        }),
      });
      
      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setMessage({ type: 'success', text: 'Profile updated successfully! ✨' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        const data = await res.json();
        setMessage({ type: 'error', text: data.error || 'Failed to update profile' });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Error updating profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }
    
    setSaving(true);
    setMessage({ type: '', text: '' });
    
    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: user.id, password: newPassword }),
      });
      
      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setNewPassword('');
        setMessage({ type: 'success', text: 'Password changed successfully! 🔒' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        const data = await res.json();
        setMessage({ type: 'error', text: data.error || 'Failed to change password' });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Error changing password' });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-blue-400 text-xl animate-pulse">Loading profile... ✨</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-3">
            My Profile
          </h1>
          <p className="text-gray-400 text-lg">Manage your account settings and preferences</p>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-xl text-center font-semibold ${
            message.type === 'success' 
              ? 'bg-green-500/20 border-2 border-green-500/50 text-green-400' 
              : 'bg-red-500/20 border-2 border-red-500/50 text-red-400'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {/* Profile Picture Section */}
          <div className="card text-center">
            <div className="relative inline-block mb-6">
              <div className="relative">
                <img 
                  src={profilePicPreview} 
                  alt="Profile" 
                  className="w-40 h-40 rounded-full border-4 border-blue-500 shadow-2xl object-cover mx-auto"
                />
                <div className="absolute bottom-0 right-0 bg-blue-500 rounded-full p-2 border-4 border-gray-900">
                  <span className="text-2xl">📷</span>
                </div>
              </div>
            </div>
            
            <button 
              type="button" 
              onClick={() => document.getElementById('profile-pic-input').click()} 
              className="btn-secondary w-full mb-4"
            >
              <span className="mr-2">🖼️</span>
              Change Picture
            </button>
            <input 
              id="profile-pic-input" 
              type="file" 
              accept="image/*" 
              onChange={handlePicChange} 
              className="hidden" 
            />
            
            <div className="mt-6 p-4 bg-blue-500/10 rounded-xl border border-blue-500/30">
              <p className="text-sm text-gray-400 mb-1">Member Since</p>
              <p className="text-blue-400 font-semibold">
                {user.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently'}
              </p>
            </div>
          </div>

          {/* Profile Info Section */}
          <div className="md:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-2xl font-bold text-blue-400 mb-6 flex items-center gap-2">
                <span>👤</span>
                <span>Personal Information</span>
              </h2>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-blue-300 mb-2 font-semibold flex items-center gap-2">
                    <span>✨</span>
                    <span>Full Name</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field"
                    placeholder="Enter your name"
                  />
                </div>
                
                <div>
                  <label className="block text-blue-300 mb-2 font-semibold flex items-center gap-2">
                    <span>📧</span>
                    <span>Email Address</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="input-field bg-gray-900 cursor-not-allowed opacity-70"
                  />
                  <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                    <span>ℹ️</span>
                    <span>Email cannot be changed</span>
                  </p>
                </div>
                
                <button 
                  onClick={handleSaveProfile} 
                  disabled={saving}
                  className="btn-primary w-full text-lg font-bold shadow-lg shadow-blue-500/50"
                >
                  {saving ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⏳</span>
                      <span>Saving...</span>
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <span>💾</span>
                      <span>Save Changes</span>
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Password Section */}
            <div className="card">
              <h2 className="text-2xl font-bold text-blue-400 mb-6 flex items-center gap-2">
                <span>🔒</span>
                <span>Security</span>
              </h2>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-blue-300 mb-2 font-semibold flex items-center gap-2">
                    <span>🔑</span>
                    <span>New Password</span>
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="input-field"
                    minLength={6}
                  />
                  <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                    <span>💡</span>
                    <span>Minimum 6 characters</span>
                  </p>
                </div>
                
                <button 
                  onClick={handleChangePassword} 
                  disabled={saving || !newPassword}
                  className="btn-secondary w-full text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="flex items-center justify-center gap-2">
                    <span>🔄</span>
                    <span>Change Password</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Sign Out Section */}
            <div className="card border-2 border-red-500/30 bg-red-500/5">
              <h2 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-2">
                <span>🚪</span>
                <span>Sign Out</span>
              </h2>
              <p className="text-gray-400 mb-4 text-sm">Sign out of your account</p>
              <button 
                onClick={handleSignOut}
                className="w-full py-3 px-6 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 font-semibold border-2 border-red-500/50 hover:border-red-500 transition-all"
              >
                <span className="flex items-center justify-center gap-2">
                  <span>👋</span>
                  <span>Sign Out</span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Booking History Section */}
        <div className="mt-8">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-blue-400 flex items-center gap-2">
                <span>📅</span>
                <span>Recent Booking History</span>
              </h2>
              <Link 
                href="/bookings" 
                className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-2 transition-all hover:scale-105"
              >
                <span>View All</span>
                <span>→</span>
              </Link>
            </div>
            
            {bookings.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📭</div>
                <p className="text-gray-400 text-xl mb-4">No bookings yet</p>
                <Link href="/dashboard" className="btn-primary inline-block">
                  Browse Rooms
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => {
                  const getRoomImage = (roomId) => {
                    const images = [
                      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&q=80',
                      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&q=80',
                      'https://images.unsplash.com/photo-1595576508896-5e6a74e0c4b1?w=400&q=80',
                      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80',
                      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&q=80',
                    ];
                    return booking.room_image || images[(roomId || 0) % images.length];
                  };
                  
                  const getStatusColor = (status) => {
                    switch(status) {
                      case 'confirmed': return 'bg-green-500/20 text-green-400 border-green-500/50';
                      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
                      case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/50';
                      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
                    }
                  };
                  
                  return (
                    <div key={booking.id || Math.random()} className="bg-gray-800/50 p-4 rounded-xl border border-gray-800 hover:border-blue-500/50 transition-all">
                      <div className="flex items-center gap-4">
                        <img 
                          src={getRoomImage(booking.room_id)} 
                          alt={booking.room_name || 'Room'} 
                          className="w-20 h-20 rounded-xl object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80';
                          }}
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-bold text-blue-400">{booking.room_name || 'Room'}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(booking.status)}`}>
                              {booking.status?.toUpperCase() || 'PENDING'}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-400">
                            <span>📅 {booking.check_in ? new Date(booking.check_in).toLocaleDateString() : 'N/A'}</span>
                            <span>→</span>
                            <span>📅 {booking.check_out ? new Date(booking.check_out).toLocaleDateString() : 'N/A'}</span>
                            <span>•</span>
                            <span className="text-blue-400 font-semibold">${parseFloat(booking.total_price || 0).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
  );
}
