import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../src/components/Layout';

export default function Account() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    setName(parsedUser.name);
    setEmail(parsedUser.email);
    setPassword(''); // Don't show actual password
    setProfilePic(parsedUser.profile_image || 'https://via.placeholder.com/100x100?text=Profile');
  }, [router]);

  const handleChangePassword = async () => {
    if (!newPassword) {
      alert('Please enter a new password');
      return;
    }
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
        alert('Password changed successfully');
      } else {
        alert('Failed to change password');
      }
    } catch (e) {
      alert('Error changing password');
    }
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: user.id, name }),
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        alert('Profile updated');
        window.location.reload();
      } else {
        alert('Failed to update profile');
      }
    } catch (e) {
      alert('Error updating profile');
    }
  };

  const handlePicChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async () => {
        setProfilePic(reader.result);
        try {
          const res = await fetch('/api/user', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: user.id, profileImage: reader.result }),
          });
          if (res.ok) {
            const updatedUser = await res.json();
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setProfilePic(updatedUser.profile_image);
          } else {
            alert('Failed to update profile picture');
          }
        } catch (e) {
          alert('Error updating profile picture');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!user) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-blue-400 text-xl animate-pulse">Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-blue-400 mb-2">Account Settings</h1>
        <p className="text-gray-400">Manage your profile and privacy settings</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Profile Section */}
        <div className="card">
          <h2 className="text-2xl font-bold text-blue-400 mb-6 flex items-center gap-2">
            <span>👤</span>
            <span>Profile</span>
          </h2>
          <div className="flex flex-col items-center mb-6">
            <img 
              src={profilePic} 
              alt="Profile" 
              className="w-32 h-32 rounded-full mb-4 border-4 border-blue-500 shadow-lg" 
            />
            <button 
              type="button" 
              onClick={() => document.getElementById('profile-pic-input').click()} 
              className="btn-secondary text-sm"
            >
              Change Profile Picture
            </button>
            <input id="profile-pic-input" type="file" accept="image/*" onChange={handlePicChange} className="hidden" />
          </div>
          <div className="mb-4">
            <label className="block text-blue-300 mb-2 font-medium">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="mb-4">
            <label className="block text-blue-300 mb-2 font-medium">Email</label>
            <input
              type="email"
              value={email}
              readOnly
              className="input-field bg-gray-900 cursor-not-allowed"
            />
            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
          </div>
          <button onClick={handleSave} className="btn-primary w-full">
            Save Changes
          </button>
        </div>
        
        {/* Privacy Section */}
        <div className="card">
          <h2 className="text-2xl font-bold text-blue-400 mb-6 flex items-center gap-2">
            <span>🔒</span>
            <span>Privacy & Security</span>
          </h2>
          <div className="mb-6">
            <label className="block text-blue-300 mb-2 font-medium">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              className="input-field"
              minLength={6}
            />
            <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
          </div>
          <button onClick={handleChangePassword} className="btn-primary w-full mb-6">
            Change Password
          </button>
          
          <div className="pt-6 border-t border-gray-800">
            <h3 className="text-lg font-semibold text-blue-300 mb-4">Password History</h3>
            <p className="text-gray-400 text-sm">
              Your password change history is securely stored. You cannot reuse your last 3 passwords.
            </p>
          </div>
        </div>
      </div>
      </div>
    </Layout>
  );
}