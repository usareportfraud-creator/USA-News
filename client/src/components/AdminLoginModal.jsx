import React, { useState } from 'react';
import { Shield, KeyRound, X, AlertCircle } from 'lucide-react';
import { loginAdmin } from '../api';

export default function AdminLoginModal({ isOpen, onClose, onSuccess }) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await loginAdmin(passcode);
      if (res.success) {
        onSuccess();
      } else {
        setError(res.message || 'Invalid passcode');
      }
    } catch (err) {
      setError('Connection error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden border border-zinc-200">
        {/* Header */}
        <div className="bg-[#0C0C0C] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-red-600" />
            <h3 className="font-black text-sm uppercase tracking-wider font-cnn">
              EDITORIAL COMMAND ACCESS
            </h3>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-zinc-600">
            Enter the editorial administration passcode to access article editing, breaking alerts, and the automatic RSS sync engine.
          </p>

          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
              Admin Passcode
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                autoFocus
                placeholder="Enter passcode (default: admin123)"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-300 rounded pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-red-600 font-mono"
              />
            </div>
            <div className="mt-2 text-[11px] text-zinc-500 bg-zinc-100 p-2 rounded border border-zinc-200">
              Default demo password: <code className="text-red-600 font-bold">admin123</code>
            </div>
          </div>

          {error && (
            <div className="flex items-center space-x-1.5 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-600 hover:bg-zinc-100 rounded transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#CC0000] hover:bg-[#990000] text-white font-bold text-xs uppercase tracking-wider px-5 py-2 rounded transition disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Unlock Admin Panel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
