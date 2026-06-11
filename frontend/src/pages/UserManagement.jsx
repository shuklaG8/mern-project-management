import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  Users,
  Search,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  XCircle,
} from 'lucide-react';
import {
  fetchUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  clearUserStatus,
} from '../store/slices/userSlice';
import useAuth from '../hooks/useAuth';
import Modal from '../components/Modal';
import Input from '../components/Input';
import EmptyState from '../components/EmptyState';
import { Spinner, TableRowSkeleton } from '../components/Loader';
import { toast } from 'react-toastify';

export const UserManagement = () => {
  const dispatch = useDispatch();
  const { users, pagination, loading, success, error } = useSelector((state) => state.users);
  const { user: currentUser } = useAuth();

  // Local UI filters & paginators
  const [search, setSearch] = useState('');
  
  // Modal controllers
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editUserData, setEditUserData] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setEditUserData(null);
    reset();
  }, [reset]);

  useEffect(() => {
    dispatch(clearUserStatus());
    dispatch(fetchUsers({ search, page: pagination.page }));
    return () => {
      dispatch(clearUserStatus());
    };
  }, [dispatch, search, pagination.page]);

  // Handle successes & failures
  useEffect(() => {
    if (success) {
      toast.success(editUserData ? 'User updated successfully' : 'User created successfully');
      dispatch(clearUserStatus());
      setTimeout(() => {
        handleCloseForm();
      }, 0);
      dispatch(fetchUsers({ search }));
    }
    if (error) {
      toast.error(error);
      dispatch(clearUserStatus());
    }
  }, [success, error, dispatch, editUserData, search, handleCloseForm]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      dispatch(fetchUsers({ search, page: newPage }));
    }
  };

  const handleOpenCreate = () => {
    setEditUserData(null);
    reset({
      name: '',
      email: '',
      password: '',
      role: 'User',
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditUserData(user);
    reset({
      name: user.name,
      email: user.email,
      password: '', // Password optional on update
      role: user.role,
    });
    setIsFormOpen(true);
  };


  const onSubmit = (data) => {
    if (editUserData) {
      // For updates, skip password if not provided
      const updatePayload = {
        name: data.name,
        email: data.email,
        role: data.role,
      };
      if (data.password) {
        updatePayload.password = data.password;
      }
      dispatch(updateAdminUser({ id: editUserData._id, userData: updatePayload }));
    } else {
      dispatch(createAdminUser(data));
    }
  };

  const handleConfirmDelete = (id) => {
    if (id === currentUser._id) {
      toast.error('You cannot delete your own account!');
      return;
    }
    setDeleteTargetId(id);
    setIsDeleteOpen(true);
  };

  const executeDelete = () => {
    dispatch(deleteAdminUser(deleteTargetId)).then(() => {
      toast.success('User deleted successfully');
      setIsDeleteOpen(false);
      setDeleteTargetId(null);
      dispatch(fetchUsers({ search }));
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            User Accounts
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Create standard user accounts, modify roles, and terminate records.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md transition-all self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>New User Account</span>
        </button>
      </div>

      {/* Filters card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-4 shadow-sm">
        <div className="relative w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search accounts by name or email..."
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm placeholder-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
          <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
        </div>
      </div>

      {/* Users grid table */}
      {loading && users.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden shadow-sm">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/50 text-left">
            <tbody>
              <TableRowSkeleton cols={4} />
              <TableRowSkeleton cols={4} />
              <TableRowSkeleton cols={4} />
            </tbody>
          </table>
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try broadening your search term or register a new user account."
        />
      ) : (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/50 text-left text-sm">
              <thead className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">User Details</th>
                  <th className="px-6 py-4">System Role</th>
                  <th className="px-6 py-4">Registered Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-slate-700 dark:text-slate-300">
                {users.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                    
                    {/* Avatar and Name */}
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3.5">
                        <img
                          src={item.avatar || 'https://api.dicebear.com/7.x/adventurer/svg'}
                          alt={item.name}
                          className="w-10 h-10 rounded-xl bg-slate-50 object-cover ring-1 ring-slate-150 dark:ring-slate-800"
                        />
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 dark:text-slate-100">{item.name}</span>
                          <span className="text-xs text-slate-400 mt-0.5">{item.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Role badge */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                        item.role === 'Admin'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                          : 'bg-primary-50 text-primary-700 dark:bg-primary-950/30 dark:text-primary-400'
                      }`}>
                        {item.role}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs">
                      {new Date(item.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Edit Account Details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        
                        {item._id !== currentUser._id && (
                          <button
                            onClick={() => handleConfirmDelete(item._id)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl px-6 py-4 shadow-sm">
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.pages} ({pagination.total} total accounts)
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Form Modal (Create/Edit) */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editUserData ? `Edit User: ${editUserData.name}` : 'Create New User Account'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

          <Input
            label="Email Address"
            id="email"
            type="email"
            placeholder="john@example.com"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email address is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
          />

          <Input
            label={editUserData ? 'New Password (leave blank to keep current)' : 'Password'}
            id="password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', {
              required: editUserData ? false : 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters',
              },
            })}
          />

          {/* Role selection dropdown */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide uppercase">
              System Authorization Role
            </label>
            <select
              id="role"
              className="px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              {...register('role')}
            >
              <option value="User">Standard User</option>
              <option value="Admin">Administrator</option>
            </select>
          </div>

          <div className="flex justify-end items-center space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800/50">
            <button
              type="button"
              onClick={handleCloseForm}
              className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm rounded-xl shadow-md disabled:opacity-50 transition-all flex items-center space-x-2"
            >
              {loading && <Spinner size="sm" className="border-t-white" />}
              <span>{editUserData ? 'Save Changes' : 'Create User'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Confirm Delete"
      >
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-red-600 dark:text-red-400">
            <XCircle className="w-6 h-6" />
            <span className="font-semibold text-sm">Are you absolutely sure?</span>
          </div>
          <p className="text-sm text-slate-500">
            This will permanently delete this user account. All assigned status records will remain, but references will show as empty. This cannot be undone.
          </p>
          <div className="flex justify-end space-x-3 pt-3">
            <button
              onClick={() => setIsDeleteOpen(false)}
              className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={executeDelete}
              className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-semibold text-sm rounded-xl shadow-md"
            >
              Yes, Delete User
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default UserManagement;
