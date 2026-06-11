import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { User as UserIcon, Lock, Shield } from 'lucide-react';
import { updateProfile, clearError } from '../store/slices/authSlice';
import useAuth from '../hooks/useAuth';
import Input from '../components/Input';
import { Spinner } from '../components/Loader';
import { toast } from 'react-toastify';

export const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading, error, success } = useAuth();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  // Pre-fill form values
  useEffect(() => {
    if (user) {
      setValue('name', user.name);
    }
  }, [user, setValue]);

  useEffect(() => {
    if (success) {
      toast.success('Profile updated successfully');
      dispatch(clearError());
      reset({ password: '' });
    }
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [success, error, dispatch, reset]);

  const onSubmit = (data) => {
    const payload = { name: data.name };
    if (data.password) {
      payload.password = data.password;
    }
    dispatch(updateProfile(payload));
  };

  return (
    <div className="max-w-3xl space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          Account Profile
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal details and credential settings
        </p>
      </div>

      {/* Profile Details Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        
        {/* Left: Avatar details */}
        <div className="flex flex-col items-center justify-center text-center space-y-3">
          <img
            src={user?.avatar || 'https://api.dicebear.com/7.x/adventurer/svg'}
            alt={user?.name}
            className="w-24 h-24 rounded-3xl bg-slate-50 border border-slate-200/50 dark:border-slate-800 object-cover"
          />
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-150">{user?.name}</h3>
            <span className="px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-950/20 text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider mt-1.5 inline-block">
              {user?.role}
            </span>
          </div>
        </div>

        {/* Right: Read only attributes */}
        <div className="md:col-span-2 space-y-4 text-xs font-semibold text-slate-500">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-950/35 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
              <span className="text-slate-400 uppercase tracking-wider">Registered Email</span>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{user?.email}</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950/35 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
              <span className="text-slate-400 uppercase tracking-wider">Created Date</span>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'N/A'}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Edit Form Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 md:p-8 shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-150 mb-6 flex items-center space-x-2">
          <Shield className="w-5 h-5 text-primary-500" />
          <span>Security & Details Settings</span>
        </h3>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="relative">
              <Input
                label="Full Name"
                id="name"
                placeholder="John Doe"
                error={errors.name?.message}
                {...register('name', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                })}
              />
              <div className="absolute right-4 top-[38px] text-slate-500">
                <UserIcon className="w-4 h-4" />
              </div>
            </div>

            <div className="relative">
              <Input
                label="Change Password (leave blank to keep current)"
                id="password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password', {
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

          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800/50">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm rounded-xl shadow-md disabled:opacity-50 transition-all flex items-center space-x-2"
            >
              {loading && <Spinner size="sm" className="border-t-white" />}
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};

export default Profile;
