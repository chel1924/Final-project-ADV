import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Dashboard() {
  const [rooms, setRooms] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Different room images for variety - using unique Unsplash hotel room images
  const getRoomImage = (roomId, roomName) => {
    const roomImages = [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80', // Modern hotel room
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', // Luxury suite
      'https://images.unsplash.com/photo-1595576508896-5e6a74e0c4b1?w=800&q=80', // Cozy bedroom
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80', // Elegant room
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80', // Comfortable room
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80', // Spacious room
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80', // Beautiful hotel
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80', // Modern design
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&q=80', // Stylish room
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80', // Beach resort
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80', // Hotel interior
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', // Luxury hotel
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80', // Premium suite
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80', // Comfortable bed
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80', // Modern bedroom
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80', // Elegant design
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&q=80', // Contemporary
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80', // Hotel room
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80', // Deluxe room
      'https://images.unsplash.com/photo-1595576508896-5e6a74e0c4b1?w=800&q=80', // Cozy space
    ];
    
    // Use room's own image if available, otherwise cycle through unique images based on room ID
    return roomImages[roomId % roomImages.length] || roomImages[0];
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      if (!token || !userData) {
        router.replace('/login');
        return;
      }
      setUser(JSON.parse(userData));
    }
  }, [router]);

  useEffect(() => {
    fetch('/api/rooms')
      .then(res => res.json())
      .then(data => {
        setRooms(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch rooms:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-blue-400 text-xl animate-pulse">Loading rooms... ✨</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
      {user && (
        <div className="card mb-8 bg-gradient-to-r from-blue-900/30 via-purple-900/20 to-blue-800/30 border-2 border-blue-500/50 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="relative flex items-center">
            <div className="relative">
              <img 
                src={user.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563eb&color=fff&size=200`} 
                alt="Profile" 
                className="w-24 h-24 rounded-full mr-6 border-4 border-blue-500 shadow-2xl object-cover hover:scale-110 transition-transform duration-300" 
              />
              <div className="absolute bottom-0 right-6 bg-green-500 rounded-full w-6 h-6 border-4 border-gray-900"></div>
            </div>
            <div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
                Welcome back, {user.name}! 👋
              </h2>
              <p className="text-gray-400 text-lg flex items-center gap-2">
                <span>📧</span>
                <span>{user.email}</span>
              </p>
              <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <span>⭐</span>
                  <span>Premium Member</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
          Escape to Paradise
        </h1>
        <p className="text-xl text-gray-400 mb-2">Your Dream Stay Awaits</p>
        <p className="text-gray-500">Discover luxurious rooms and unforgettable experiences</p>
      </div>

      {/* Rooms Grid */}
      {rooms.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-xl">No rooms available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map(room => {
            // Use room's own image if available, otherwise use unique image based on room ID
            const roomImage = room.images || getRoomImage(room.id, room.name);
            return (
              <div key={room.id} className="card group overflow-hidden hover:scale-105 transition-transform duration-300">
                <div className="relative h-64 overflow-hidden rounded-xl mb-4">
                  <img 
                    src={roomImage} 
                    alt={room.name} 
                    className="room-image"
                    onError={(e) => {
                      // Fallback to a different image if the first one fails
                      e.target.src = getRoomImage((room.id % 20) + 1, room.name);
                    }}
                  />
                  <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full font-semibold">
                    ${room.price || room.price_per_night || '0'}/night
                  </div>
                  {room.available === 0 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="text-white font-bold text-xl">Unavailable</span>
                    </div>
                  )}
                </div>
                
                <h2 className="text-2xl font-bold text-blue-400 mb-2">{room.name}</h2>
                <p className="text-gray-400 mb-4 line-clamp-2">{room.description || 'Luxurious accommodation with modern amenities.'}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <span className="text-yellow-400 text-xl mr-1">⭐</span>
                    <span className="text-gray-300">4.8</span>
                  </div>
                  <div className="flex items-center text-gray-400">
                    <span className="mr-1">👥</span>
                    <span>{room.capacity || 2} guests</span>
                  </div>
                </div>
                
                {room.amenities && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {room.amenities.split(',').slice(0, 3).map((amenity, idx) => (
                      <span key={idx} className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full">
                        {amenity.trim()}
                      </span>
                    ))}
                  </div>
                )}
                
                <Link 
                  href={`/room/${room.id}`} 
                  className="btn-primary w-full text-center block"
                >
                  View Details & Book
                </Link>
              </div>
            );
          })}
        </div>
      )}
      </div>
  );
}