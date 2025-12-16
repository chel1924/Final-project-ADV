import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function RoomPage() {
  const [room, setRoom] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState(null);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (!id) return;

    // fetch room details
    fetch(`/api/rooms/${id}`)
      .then(res => res.ok ? res.json() : Promise.reject('Room not found'))
      .then(data => setRoom(data))
      .catch(err => {
        console.error(err);
        setRoom(null);
      });

    // fetch reviews
    fetch(`/api/reviews?roomId=${id}`)
      .then(res => res.ok ? res.json() : [])
      .then(data => setReviews(Array.isArray(data) ? data : []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBooking = async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || !user.email) return router.push('/login');
    if (!checkIn || !checkOut || !paymentMethod) return alert('Fill all fields');

    try {
      const body = { roomId: id, checkIn, checkOut, paymentMethod, userEmail: user.email };
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (res.ok) {
        setBookingSuccess(true);
        setTimeout(() => router.push('/bookings'), 2000);
      } else {
        const data = await res.json();
        alert('Booking failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      alert('Booking failed');
    }
  };

  const handleReview = async e => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.email) return alert('Please login');

    const formData = new FormData();
    formData.append('userEmail', user.email);
    formData.append('roomId', id);
    formData.append('rating', rating);
    formData.append('comment', comment);
    if (photo) formData.append('photo', photo);

    try {
      const res = await fetch('/api/reviews', { method: 'POST', body: formData });
      if (!res.ok) {
        const err = await res.json();
        return alert('Failed: ' + (err.error || 'Unknown error'));
      }
      const newReview = await res.json();
      setReviews(prev => [...prev, newReview]);
      setRating(5);
      setComment('');
      setPhoto(null);
      alert('Review submitted!');
    } catch (err) {
      console.error(err);
      alert('Error submitting review');
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (!room) return <div className="text-center py-8">Room not found</div>;

  const nights = checkIn && checkOut ? Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24)) : 0;
  const totalPrice = nights > 0 ? (parseFloat(room.price || 0) * nights).toFixed(2) : room.price || 0;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-2 text-blue-400">{room.name}</h1>
      <p className="mb-4 text-gray-300">{room.description}</p>

      <div className="card mb-6">
        <h2 className="text-2xl font-bold mb-2 text-blue-400">Reviews ({reviews.length})</h2>
        {reviews.length === 0 && <p className="text-gray-400">No reviews yet.</p>}
        {reviews.map((r, i) => (
          <div key={r.id || i} className="border border-gray-700 p-4 mb-4 rounded-xl bg-gray-800">
            <strong className="text-blue-300">{r.user_name}</strong> <span className="text-yellow-400">({r.rating}⭐)</span>
            <p className="text-gray-300 mt-1">{r.comment}</p>
            {r.photo_url && <img src={r.photo_url} className="room-image mt-2" alt="Review photo" />}
          </div>
        ))}
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-bold mb-4 text-blue-400">Leave a Review</h2>
        <form onSubmit={handleReview} className="space-y-4">
          <div>
            <label className="block text-blue-300 mb-2">Rating</label>
            <select value={rating} onChange={e => setRating(parseInt(e.target.value))} className="input-field">
              {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
            </select>
          </div>
          <div>
            <label className="block text-blue-300 mb-2">Comment</label>
            <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a review" className="input-field" rows="4" />
          </div>
          <div>
            <label className="block text-blue-300 mb-2">Photo (optional)</label>
            <input type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} className="input-field" />
          </div>
          <button type="submit" className="btn-primary">Submit Review</button>
        </form>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4 text-blue-400">Book This Room</h2>
        {bookingSuccess && <div className="mb-4 p-4 bg-green-500/20 border border-green-500/50 rounded-xl text-green-400">Booking successful! Redirecting...</div>}
        <div className="space-y-4">
          <div>
            <label className="block text-blue-300 mb-2">Check-in Date</label>
            <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-blue-300 mb-2">Check-out Date</label>
            <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-blue-300 mb-2">Payment Method</label>
            <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="input-field">
            <option value="">Select Payment Method</option>
            <option value="paypal">PayPal</option>
            <option value="credit_card">Credit Card</option>
            <option value="gcash">GCash</option>
            <option value="maya">Maya</option>
          </select>
          </div>
          <div className="text-lg font-semibold text-blue-400">Total: ${totalPrice}</div>
          <button onClick={handleBooking} className="btn-primary w-full">Book Now</button>
        </div>
      </div>
    </div>
  );
}