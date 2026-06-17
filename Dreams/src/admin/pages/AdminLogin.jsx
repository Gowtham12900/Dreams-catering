import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { AdminAuthContext } from '../context/AdminAuthContext';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AdminAuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/login', { username, password });
      if (res.data.success) {
        login(res.data.token);
        toast.success('Login successful');
        navigate('/admin/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F8F5F0] p-4">
      <div className="w-full max-w-sm p-5 sm:p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
        <div className="text-center mb-5">
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#6B171F] mb-1">Admin Login</h1>
          <p className="text-gray-500 text-xs sm:text-sm">Secure portal for Dreams Catering</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] sm:text-xs font-bold uppercase text-[#D4AF37] ml-1">Username / Email</label>
            <div className="relative">
              <User size={16} className="absolute inset-y-0 left-3 my-auto text-gray-400" />
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2 sm:py-2.5 bg-[#F8F5F0] rounded-xl outline-none focus:ring-2 focus:ring-[#6B171F]/20 text-xs sm:text-sm"
                placeholder="admin@dreamscatering.com"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] sm:text-xs font-bold uppercase text-[#D4AF37] ml-1">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute inset-y-0 left-3 my-auto text-gray-400" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2 sm:py-2.5 bg-[#F8F5F0] rounded-xl outline-none focus:ring-2 focus:ring-[#6B171F]/20 text-xs sm:text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-2 sm:py-2.5 bg-[#6B171F] text-[#D4AF37] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#5c141a] transition-all disabled:opacity-70 text-xs sm:text-sm mt-2"
          >
            {loading ? 'Logging in...' : (
              <>
                <span>Enter Dashboard</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
