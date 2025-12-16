import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Payment() {
  const [payments, setPayments] = useState([]);
  const [method, setMethod] = useState('paypal');
  const [number, setNumber] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      // Load payments from localStorage if available
      const storedPayments = localStorage.getItem('payments');
      if (storedPayments) {
        try {
          setPayments(JSON.parse(storedPayments));
        } catch (e) {
          console.error('Failed to parse payments:', e);
        }
      }
    }
  }, [router]);

  const handleAdd = () => {
    if (!number) return;
    const newPayments = [...payments, { method, number }];
    setPayments(newPayments);
    localStorage.setItem('payments', JSON.stringify(newPayments));
    setNumber('');
    alert('Payment method added');
  };

  const handleRemove = (index) => {
    const newPayments = payments.filter((_, i) => i !== index);
    setPayments(newPayments);
    localStorage.setItem('payments', JSON.stringify(newPayments));
  };

  const getMethodIcon = (method) => {
    switch(method) {
      case 'paypal': return '💳';
      case 'credit_card': return '💳';
      case 'gcash': return '📱';
      case 'maya': return '📱';
      default: return '💳';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-blue-400 mb-2">Payment Methods</h1>
        <p className="text-gray-400">Manage your payment options for seamless bookings</p>
      </div>
      
      <div className="card mb-6">
        <h2 className="text-2xl font-bold text-blue-400 mb-6 flex items-center gap-2">
          <span>➕</span>
          <span>Add Payment Method</span>
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-blue-300 mb-2 font-medium">Payment Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="input-field"
            >
              <option value="paypal">💳 PayPal</option>
              <option value="credit_card">💳 Credit Card</option>
              <option value="gcash">📱 GCash</option>
              <option value="maya">📱 Maya</option>
            </select>
          </div>
          <div>
            <label className="block text-blue-300 mb-2 font-medium">
              {method === 'paypal' ? 'PayPal Email' : method === 'credit_card' ? 'Card Number' : 'Phone Number'}
            </label>
            <input
              type="text"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder={method === 'paypal' ? 'email@example.com' : method === 'credit_card' ? '1234 5678 9012 3456' : '+63 912 345 6789'}
              className="input-field"
            />
          </div>
        </div>
        <button onClick={handleAdd} className="btn-primary mt-4">
          Add Payment Method
        </button>
      </div>
      
      <div className="card">
        <h2 className="text-2xl font-bold text-blue-400 mb-6 flex items-center gap-2">
          <span>💳</span>
          <span>Your Payment Methods</span>
        </h2>
        {payments.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💳</div>
            <p className="text-gray-400 text-xl mb-4">No payment methods added yet.</p>
            <p className="text-gray-500">Add a payment method above to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {payments.map((p, index) => (
              <div key={index} className="bg-gray-800/50 p-4 rounded-xl border border-gray-800 flex items-center justify-between hover:border-blue-500/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-4xl">{getMethodIcon(p.method)}</div>
                  <div>
                    <p className="font-semibold text-blue-400">{p.method.toUpperCase().replace('_', ' ')}</p>
                    <p className="text-gray-400 text-sm">{p.number}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleRemove(index)} 
                  className="btn-secondary text-red-400 hover:bg-red-500/20 border-red-500/50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}