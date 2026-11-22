import React, { useState } from 'react';
import { Shield, KeyRound, AlertCircle, ArrowLeft } from 'lucide-react';
import { loginAdmin } from '../api';

export default function AdminLoginPage({ onLoginSuccess, onBackToSite }) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await loginAdmin(passcode);
      if (res.success && res.token) {
        sessionStorage.setItem('usa_news_admin_token', res.token);
        onLoginSuccess();
      } else {
        setError(res.message || 'Invalid admin passcode');
      }
    } catch (err) {
      setError('Connection error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-white flex flex-col justify-between selection:bg-red-500 selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-[#CC0000] text-white font-black text-base flex items-center justify-center rounded-xs shadow">
            US
          </div>
          <div>
            <span className="font-black text-lg tracking-tight font-cnn">
              USA NEWS <span className="text-[#CC0000]">24</span>
            </span>
            <span className="ml-2 text-xs text-zinc-400 font-mono hidden sm:inline">
              EDITORIAL WORKSPACE
            </span>
          </div>
        </div>

        <button
          onClick={onBackToSite}
          className="flex items-center space-x-1.5 text-xs font-bold text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to News Website</span>
        </button>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-lg p-8 shadow-2xl">
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 bg-red-600/10 border border-red-500/20 rounded-full flex items-center justify-center">
              <Shield className="w-7 h-7 text-red-500" />
            </div>
          </div>

          <h2 className="text-xl font-black text-center text-white uppercase tracking-tight font-cnn mb-1">
            Editorial Command Center
          </h2>
          <p className="text-xs text-center text-zinc-400 mb-6">
            Authorized access only. Sign in to edit articles, manage breaking alerts, and control automated news sync.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1.5">
                Admin Passcode
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="Enter passcode..."
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-red-500 font-mono placeholder-zinc-500"
                />
              </div>

              <div className="mt-3 bg-zinc-800/80 border border-zinc-700/80 rounded p-2.5 text-[11px] text-zinc-300 flex items-center justify-between">
                <span>Default passcode:</span>
                <code className="text-red-400 font-bold bg-black/50 px-2 py-0.5 rounded font-mono">
                  admin123
                </code>
              </div>
            </div>

            {error && (
              <div className="flex items-center space-x-2 text-xs text-red-400 bg-red-950/40 border border-red-800/60 p-2.5 rounded">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#CC0000] hover:bg-[#990000] text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded transition shadow-md disabled:opacity-50 mt-2"
            >
              {loading ? 'Verifying...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-zinc-800 text-center">
            <button
              onClick={onBackToSite}
              className="text-xs text-zinc-400 hover:text-white transition"
            >
              ← Return to public USA News 24 front page
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-4 text-center text-zinc-500 text-[11px]">
        USA NEWS 24 Editorial Management System • Confidential & Secure
      </footer>
    </div>
  );
}
