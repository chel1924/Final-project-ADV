import { useEffect, useState } from 'react';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!user.id) {
      alert('Please login');
      return;
    }

    fetch(`/api/bookings?userId=${user.id}`)
      .then(res => res.json())
      .then(data => setBookings(Array.isArray(data) ? data : []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (bookingId) => {
    console.log('Cancel clicked:', bookingId);

    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          status: 'cancelled'
        })
      });

      if (res.ok) {
        setBookings(prev =>
          prev.map(b =>
            b.id === bookingId ? { ...b, status: 'cancelled' } : b
          )
        );
        alert('Booking cancelled!');
      } else {
        alert('Failed to cancel booking');
      }
    } catch (error) {
      alert('Error cancelling booking');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">My Bookings</h1>

      {bookings.length === 0 && (
        <div>No bookings found.</div>
      )}

      {bookings.map(booking => (
        <div key={booking.id} className="border p-4 mb-4 rounded">
          <div>
            <strong>Room:</strong> {booking.room_name}
          </div>

          <div>
            <strong>Check-in:</strong> {booking.check_in}
          </div>

          <div>
            <strong>Check-out:</strong> {booking.check_out}
          </div>

          <div>
            <strong>Total Price:</strong> ${booking.total_price}
          </div>

          <div>
            <strong>Status:</strong> {booking.status}
          </div>

          {booking.status !== 'cancelled' && (
            <button
              type="button"
              onClick={() => handleCancel(booking.id)}
              className="bg-red-500 text-white px-4 py-2 rounded mt-2"
            >
              Cancel Booking
            </button>
          )}

          {booking.status === 'cancelled' && (
            <div className="text-red-400 font-semibold mt-2">
              Cancelled
            </div>
          )}
        </div>
      ))}
    </div>
  );
}