import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { loginUser, clearError } from '../store/slices/authSlice';
import useAuth from '../hooks/useAuth';
import Input from '../components/Input';
import { Spinner } from '../components/Loader';
import { toast } from 'react-toastify';

export const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { role } = useParams(); // 'admin' or 'user'
  const { loading, error, isAuthenticated } = useAuth();
  
  // 'Admin' or 'User' dynamic tab based on URL route parameter
  const activeTab = role === 'user' ? 'User' : 'Admin';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    }
  });

  // Clear previous auth errors on mount
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Navigate if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const onSubmit = (data) => {
    dispatch(loginUser(data));
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Dynamic Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[60%] rounded-full bg-primary-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[60%] rounded-full bg-violet-900/20 blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-primary-500/20 animate-pulse">
            P
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white tracking-tight">
          Welcome to TaskFlow Pro
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Simplify your project operations and deliver on time.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4 sm:px-0">
        <div className="bg-slate-950/40 border border-slate-800/60 backdrop-blur-xl py-8 px-6 sm:px-10 rounded-3xl shadow-2xl space-y-6">
          
          {/* Role Sliding Switch / Tabs */}
          <div className="relative p-1 bg-slate-900/80 border border-slate-800/40 rounded-xl flex items-center">
            {/* Sliding highlight */}
            <div
              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-primary-600 rounded-lg shadow-md transition-all duration-300 ${
                activeTab === 'User' ? 'left-[calc(50%+2px)]' : 'left-[6px]'
              }`}
            />
            <button
              type="button"
              onClick={() => navigate('/login/admin')}
              className={`relative z-10 w-1/2 text-center py-2 text-xs font-bold transition-colors duration-300 ${
                activeTab === 'Admin' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Administrator
            </button>
            <button
              type="button"
              onClick={() => navigate('/login/user')}
              className={`relative z-10 w-1/2 text-center py-2 text-xs font-bold transition-colors duration-300 ${
                activeTab === 'User' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Standard User
            </button>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            
            {/* Email field */}
            <div className="relative">
              <Input
                label="Email Address"
                id="email"
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email address is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
              />
              <div className="absolute right-4 top-[38px] text-slate-500">
                <Mail className="w-4 h-4" />
              </div>
            </div>

            {/* Password field */}
            <div className="relative">
              <Input
                label="Password"
                id="password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                })}
              />
              <div className="absolute right-4 top-[38px] text-slate-500">
                <Lock className="w-4 h-4" />
              </div>
            </div>

            {/* Submit */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-primary-600 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? (
                  <span className="flex items-center space-x-2">
                    <Spinner size="sm" className="border-t-white" />
                    <span>Signing in...</span>
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>

          </form>

        </div>
      </div>

    </div>
  );
};

export default Login;
