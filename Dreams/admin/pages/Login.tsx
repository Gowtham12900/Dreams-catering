import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import adminApi from '../services/api';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await adminApi.login({ username, password });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('adminToken', data.token);
        navigate('/admin/dashboard');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Invalid credentials');
      }
    } catch (err) {
      console.error('Login error:', err);
      // Fallback for development if backend isn't ready
      if (username === 'admin' && password === 'admin123') {
          localStorage.setItem('adminToken', 'dummy-token');
          navigate('/admin/dashboard');
      } else {
          setError('Server connection failed. Try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F8F5F0] relative overflow-hidden font-sans">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary-maroon/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-gold/10 rounded-full blur-[100px]" />
      <div className="kolam-pattern absolute inset-0 opacity-[0.03] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md p-8 bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(107,23,31,0.1)] border border-white/50 relative z-10"
      >
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary-maroon rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary-maroon/20">
            <img src="/logo.png" alt="Logo" className="w-12 h-12 object-contain" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-secondary-brown mb-2 tracking-tight">Admin Portal</h1>
          <p className="text-secondary-brown/60 text-sm">Secure access for Dreams Catering management</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-primary-gold ml-1">Username</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-secondary-brown/40 group-focus-within:text-primary-maroon transition-colors">
                <User size={18} />
              </div>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-12 pr-4 py-4 bg-[#F8F5F0] border-none rounded-2xl focus:ring-2 focus:ring-primary-maroon/20 transition-all outline-none text-secondary-brown font-medium"
                placeholder="Enter username"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-primary-gold ml-1">Password</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-secondary-brown/40 group-focus-within:text-primary-maroon transition-colors">
                <Lock size={18} />
              </div>
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-12 pr-12 py-4 bg-[#F8F5F0] border-none rounded-2xl focus:ring-2 focus:ring-primary-maroon/20 transition-all outline-none text-secondary-brown font-medium"
                placeholder="••••••••"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-secondary-brown/40 hover:text-primary-maroon transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <motion.p 
              initial={{ opacity: 0, x: -10 }} 
              animate={{ opacity: 1, x: 0 }} 
              className="text-red-500 text-xs font-bold bg-red-50 p-3 rounded-xl flex items-center gap-2 border border-red-100"
            >
              <span className="w-1 h-1 bg-red-500 rounded-full animate-pulse" />
              {error}
            </motion.p>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-primary-maroon text-primary-gold font-bold rounded-2xl shadow-xl shadow-primary-maroon/20 hover:bg-[#5c1619] transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 relative overflow-hidden group"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-primary-gold border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Enter Dashboard</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-secondary-brown/5 text-center">
          <p className="text-secondary-brown/40 text-[10px] uppercase tracking-[0.2em] font-bold">
            Authorized Personnel Only
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
