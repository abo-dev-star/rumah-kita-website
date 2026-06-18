import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { authApi } from '../../api';
import logo from '../../assets/images/logo.png';
import loginBg from '../../assets/images/login-bg.png';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authApi.login({ email, password });
      if (response.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen font-poppins flex flex-col overflow-hidden" style={{ background: '#f5f5dc' }}>
      {/* Header Section with diagonal cut */}
      <div
        className="relative w-full flex flex-col items-center pt-10 pb-40"
        style={{
          background: 'linear-gradient(135deg, #1a3636 0%, #2f4f4f 50%, #4a7a7a 100%)',
          clipPath: 'polygon(0 0, 100% 0, 100% 75%, 50% 100%, 0 75%)',
        }}
      >
        {/* Background image overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${loginBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.15,
          }}
        />

        {/* Subtle dotted overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Logo & Brand */}
        <div className="relative z-10 flex flex-col items-center mb-4">
          <img src={logo} alt="Rumah Kita" className="h-16 w-16 object-contain bg-secondary rounded-full p-2" />
          <h2 className="text-white text-xl font-bold tracking-wide mt-2">Rumah Kita</h2>
        </div>

        {/* Welcome Text */}
        <h1 className="relative z-10 text-white text-2xl md:text-3xl font-semibold">
          Hello 👋 Welcome!
        </h1>
      </div>

      {/* Login Card */}
      <div className="relative z-20 flex justify-center -mt-20 px-4">
        <div className="relative w-full max-w-md">
          {/* Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-1">
              <span className="text-accent">L</span>ogIn
            </h2>
            <p className="text-gray-400 text-sm mb-6">Please login to admin dashboard</p>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin}>
              {/* Email */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-medium mb-1.5">
                  Email<span className="text-red-500">*</span>
                </label>
                <input
                  id="email-input"
                  type="email"
                  placeholder="Admin@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
              </div>

              {/* Password */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-medium mb-1.5">
                  Password<span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <FiEyeOff className="w-5 h-5" />
                    ) : (
                      <FiEye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot */}
              <div className="flex justify-between items-center mb-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-gray-500">Remember me</span>
                </label>
              </div>

              {/* Login Button */}
              <button
                id="login-button"
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-accent hover:bg-primary text-white font-semibold rounded-lg transition-all duration-200 shadow-lg shadow-accent/30 hover:shadow-primary/50 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Logging in...
                  </span>
                ) : (
                  'Login'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom spacing */}
      <div className="flex-1 min-h-16" />
    </div>
  );
}

export default Login;
