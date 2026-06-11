import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  FolderKanban,
  Search,
  Plus,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Paperclip,
  XCircle,
} from 'lucide-react';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  clearProjectStatus,
  setFilters,
} from '../store/slices/projectSlice';
import { fetchUsers } from '../store/slices/userSlice';
import useAuth from '../hooks/useAuth';
import Modal from '../components/Modal';
import Input from '../components/Input';
import EmptyState from '../components/EmptyState';
import { Spinner, TableRowSkeleton } from '../components/Loader';
import { toast } from 'react-toastify';

export const ProjectList = () => {
  const dispatch = useDispatch();
  const { projects, filters, pagination, loading, success, error } = useSelector((state) => state.projects);
  const { users } = useSelector((state) => state.users);
  const { user, isAdmin } = useAuth();

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editProjectData, setEditProjectData] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  // Local state for selected attachments
  const [selectedFiles, setSelectedFiles] = useState([]);

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setEditProjectData(null);
    setSelectedFiles([]);
    reset();
  }, [reset]);

  useEffect(() => {
    dispatch(clearProjectStatus());
    dispatch(fetchProjects({ ...filters, page: pagination.page }));
    if (isAdmin) {
      dispatch(fetchUsers({ limit: 100 })); // Get all users for assignment
    }
    return () => {
      dispatch(clearProjectStatus());
    };
  }, [dispatch, filters, pagination.page, isAdmin]);

  // Handle successes & failures
  useEffect(() => {
    if (success) {
      toast.success(editProjectData ? 'Project updated successfully' : 'Project created successfully');
      dispatch(clearProjectStatus());
      setTimeout(() => {
        handleCloseForm();
      }, 0);
      dispatch(fetchProjects(filters));
    }
    if (error) {
      toast.error(error);
      dispatch(clearProjectStatus());
    }
  }, [success, error, dispatch, editProjectData, filters, handleCloseForm]);

  const handleSearchChange = (e) => {
    dispatch(setFilters({ search: e.target.value }));
  };

  const handleStatusFilter = (status) => {
    dispatch(setFilters({ status }));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      dispatch(fetchProjects({ ...filters, page: newPage }));
    }
  };

  // Open creation form
  const handleOpenCreate = () => {
    setEditProjectData(null);
    setSelectedFiles([]);
    reset({
      title: '',
      description: '',
      startDate: '',
      endDate: '',
      status: 'Pending',
      assignedUser: '',
    });
    setIsFormOpen(true);
  };

  // Open edit form
  const handleOpenEdit = (project) => {
    setEditProjectData(project);
    setSelectedFiles([]);
    
    // Parse dates to yyyy-MM-dd
    const startStr = project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '';
    const endStr = project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '';

    const assignedUserObj = project.assignedUsers.find((u) => u && typeof u === 'object' && u.role !== 'Admin');
    const selectedUserId = assignedUserObj ? assignedUserObj._id : '';

    reset({
      title: project.title,
      description: project.description,
      startDate: startStr,
      endDate: endStr,
      status: project.status,
      assignedUser: selectedUserId,
    });
    setIsFormOpen(true);
  };


  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Max 3 files constraint
    const currentAttachmentsCount = editProjectData ? editProjectData.attachments.length : 0;
    if (files.length + currentAttachmentsCount > 3) {
      toast.error(`You can select at most ${3 - currentAttachmentsCount} additional files.`);
      e.target.value = '';
      return;
    }

    // Validate size (5MB)
    const invalidFile = files.find((f) => f.size > 5 * 1024 * 1024);
    if (invalidFile) {
      toast.error('File size exceeds the 5MB limit');
      e.target.value = '';
      return;
    }

    setSelectedFiles(files);
  };

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('startDate', data.startDate);
    formData.append('endDate', data.endDate);
    formData.append('status', data.status);
    
    // Append user IDs: auto-assign all admins + selected standard user (teammate)
    const adminIds = users.filter((u) => u.role === 'Admin').map((u) => u._id);
    if (user && user.role === 'Admin' && !adminIds.includes(user._id)) {
      adminIds.push(user._id);
    }
    
    const assigned = [...adminIds];
    if (data.assignedUser) {
      assigned.push(data.assignedUser);
    }
    formData.append('assignedUsers', JSON.stringify(assigned));

    // Append file attachments
    selectedFiles.forEach((file) => {
      formData.append('attachments', file);
    });

    if (editProjectData) {
      dispatch(updateProject({ id: editProjectData._id, formData }));
    } else {
      dispatch(createProject(formData));
    }
  };

  const handleConfirmDelete = (id) => {
    setDeleteTargetId(id);
    setIsDeleteOpen(true);
  };

  const executeDelete = () => {
    dispatch(deleteProject(deleteTargetId)).then(() => {
      toast.success('Project deleted successfully');
      setIsDeleteOpen(false);
      setDeleteTargetId(null);
      dispatch(fetchProjects(filters));
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Workspace Projects
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse and manage software development projects
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={handleOpenCreate}
            className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md transition-all self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search projects..."
            value={filters.search}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm placeholder-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
          <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
        </div>

        {/* Status filters */}
        <div className="flex items-center space-x-1.5 self-start md:self-auto overflow-x-auto w-full md:w-auto">
          {['', 'Pending', 'In-Progress', 'Completed'].map((status) => (
            <button
              key={status}
              onClick={() => handleStatusFilter(status)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-all ${
                filters.status === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {status || 'All Status'}
            </button>
          ))}
        </div>

      </div>

      {/* Projects Table */}
      {loading && projects.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden shadow-sm">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/50 text-left">
            <tbody>
              <TableRowSkeleton cols={5} />
              <TableRowSkeleton cols={5} />
              <TableRowSkeleton cols={5} />
            </tbody>
          </table>
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description={isAdmin ? 'Get started by creating your first software project.' : 'You are currently not assigned to any projects.'}
          actionButton={
            isAdmin && (
              <button
                onClick={handleOpenCreate}
                className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm px-4 py-2 rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>Create project</span>
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/50 text-left text-sm">
              <thead className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Timeline</th>
                  <th className="px-6 py-4">Teammates</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-slate-700 dark:text-slate-300">
                {projects.map((proj) => (
                  <tr key={proj._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                    
                    {/* Title */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <Link to={`/projects/${proj._id}`} className="font-bold text-slate-800 dark:text-slate-100 hover:text-primary-600 transition-colors">
                          {proj.title}
                        </Link>
                        <span className="text-xs text-slate-400 mt-1 truncate max-w-xs">{proj.description}</span>
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                        proj.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                          : proj.status === 'In-Progress'
                          ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {proj.status}
                      </span>
                    </td>

                    {/* Timeline */}
                    <td className="px-6 py-4">
                      <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                        <p>Starts: {new Date(proj.startDate).toLocaleDateString()}</p>
                        <p className="font-semibold text-slate-700 dark:text-slate-300">Ends: {new Date(proj.endDate).toLocaleDateString()}</p>
                      </div>
                    </td>

                    {/* Teammates avatars */}
                    <td className="px-6 py-4">
                      <div className="flex -space-x-2 overflow-hidden">
                        {proj.assignedUsers.slice(0, 4).map((user) => (
                          <img
                            key={user._id}
                            src={user.avatar || 'https://api.dicebear.com/7.x/adventurer/svg'}
                            alt={user.name}
                            title={user.name}
                            className="inline-block h-7 w-7 rounded-full ring-2 ring-white dark:ring-slate-900 bg-slate-50 object-cover"
                          />
                        ))}
                        {proj.assignedUsers.length > 4 && (
                          <div className="flex items-center justify-center h-7 w-7 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 ring-2 ring-white dark:ring-slate-900">
                            +{proj.assignedUsers.length - 4}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Actions button */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <Link
                          to={`/projects/${proj._id}`}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => handleOpenEdit(proj)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                              title="Edit Project"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleConfirmDelete(proj._id)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                              title="Delete Project"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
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
                Page {pagination.page} of {pagination.pages} ({pagination.total} total projects)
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
        title={editProjectData ? `Edit Project: ${editProjectData.title}` : 'Create New Project'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Project Title"
            id="title"
            placeholder="e.g. Redesign Landing Page"
            error={errors.title?.message}
            {...register('title', {
              required: 'Title is required',
              minLength: { value: 3, message: 'Title must be at least 3 characters' },
            })}
          />

          <div className="flex flex-col space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide uppercase">
              Project Description
            </label>
            <textarea
              id="description"
              rows="3"
              placeholder="Provide a summary of the scope and deliverables..."
              className={`px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${
                errors.description ? 'border-red-500 focus:ring-red-500/10' : ''
              }`}
              {...register('description', {
                required: 'Description is required',
                minLength: { value: 5, message: 'Description must be at least 5 characters' },
              })}
            />
            {errors.description && (
              <span className="text-xs text-red-500 font-medium">{errors.description.message}</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Start Date"
              id="startDate"
              type="date"
              error={errors.startDate?.message}
              onClick={(e) => e.target.showPicker && e.target.showPicker()}
              {...register('startDate', { required: 'Start date is required' })}
            />
            <Input
              label="End Date"
              id="endDate"
              type="date"
              error={errors.endDate?.message}
              onClick={(e) => e.target.showPicker && e.target.showPicker()}
              {...register('endDate', { required: 'End date is required' })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Status Select */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide uppercase">
                Status
              </label>
              <select
                id="status"
                className="px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                {...register('status')}
              >
                <option value="Pending">Pending</option>
                <option value="In-Progress">In-Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* File upload field */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide uppercase flex items-center space-x-1">
                <Paperclip className="w-3.5 h-3.5" />
                <span>Upload Attachments (Max 3 total, max 5MB)</span>
              </label>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 dark:file:bg-slate-800 dark:file:text-slate-300 hover:file:bg-primary-100 text-xs text-slate-400"
              />
              {selectedFiles.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {selectedFiles.map((file, i) => (
                    <span key={i} className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded flex items-center space-x-1">
                      <span>{file.name.slice(0, 15)}...</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Teammates Assign Dropdown */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide uppercase">
              Assign Teammate
            </label>
            <select
              id="assignedUser"
              className="px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              {...register('assignedUser')}
            >
              <option value="">No teammate assigned</option>
              {users
                .filter((u) => u.role !== 'Admin')
                .map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.email})
                  </option>
                ))}
            </select>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end items-center space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800/50">
            <button
              type="button"
              onClick={handleCloseForm}
              className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm rounded-xl shadow-md disabled:opacity-50 transition-all flex items-center space-x-2"
            >
              {loading && <Spinner size="sm" className="border-t-white" />}
              <span>{editProjectData ? 'Save Changes' : 'Create Project'}</span>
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
            This action will permanently delete the project and all attached files. This cannot be undone.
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
              className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-semibold text-sm rounded-xl shadow-md transition-all"
            >
              Yes, Delete
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default ProjectList;
