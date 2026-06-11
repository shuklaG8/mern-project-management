import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import {
  FolderKanban,
  Calendar,
  Paperclip,
  Trash2,
  Download,
  FileText,
  FileImage,
  ChevronRight,
  Activity,
} from 'lucide-react';
import {
  fetchProjectById,
  updateProjectStatus,
  removeAttachment,
  clearProjectStatus,
} from '../store/slices/projectSlice';
import useAuth from '../hooks/useAuth';
import { Spinner } from '../components/Loader';
import { toast } from 'react-toastify';
import Modal from '../components/Modal';

export const ProjectDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedProject: project, loading, error } = useSelector((state) => state.projects);
  const { user } = useAuth();
  
  const [statusInput, setStatusInput] = useState('Pending');
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState('');
  const [doneMsg, setDoneMsg] = useState('');
  const [doingMsg, setDoingMsg] = useState('');
  const [willDoMsg, setWillDoMsg] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  const [prevStatus, setPrevStatus] = useState(null);
  if (project && project.status !== prevStatus) {
    setPrevStatus(project.status);
    setStatusInput(project.status);
  }

  useEffect(() => {
    dispatch(fetchProjectById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearProjectStatus());
    }
  }, [error, dispatch]);

  if (loading && !project) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-slate-500">Project details not found.</p>
        <Link to="/projects" className="text-primary-600 font-bold hover:underline">
          Go back to projects
        </Link>
      </div>
    );
  }

  // Check if standard User is assigned to this project
  const isAssigned = project.assignedUsers.some((u) => u._id === user?._id);
  const canUpdateStatus = user?.role === 'Admin' || isAssigned;

  const handleStatusChange = (e) => {
    const nextStatus = e.target.value;
    setPendingStatus(nextStatus);
    setIsStatusModalOpen(true);
  };

  const handleCancelStatus = () => {
    setIsStatusModalOpen(false);
    setPendingStatus('');
    setDoneMsg('');
    setDoingMsg('');
    setWillDoMsg('');
    if (project) {
      setStatusInput(project.status);
    }
  };

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    if (!doneMsg.trim() || !doingMsg.trim() || !willDoMsg.trim()) {
      toast.error('Please describe what tasks you have done, are doing, and will do.');
      return;
    }
    setStatusLoading(true);
    dispatch(
      updateProjectStatus({
        projectId: project._id,
        status: pendingStatus,
        done: doneMsg,
        doing: doingMsg,
        willDo: willDoMsg,
      })
    )
      .then((res) => {
        setStatusLoading(false);
        if (!res.error) {
          toast.success(`Project status updated to: ${pendingStatus}`);
          setIsStatusModalOpen(false);
          setDoneMsg('');
          setDoingMsg('');
          setWillDoMsg('');
          dispatch(fetchProjectById(id));
        }
      })
      .catch(() => {
        setStatusLoading(false);
      });
  };

  const handleDeleteAttachment = (attachmentId) => {
    dispatch(removeAttachment({ projectId: project._id, attachmentId })).then((res) => {
      if (!res.error) {
        toast.success('Attachment removed successfully');
      }
    });
  };

  const getAttachmentIcon = (mimeType) => {
    if (mimeType?.includes('image')) return <FileImage className="w-5 h-5 text-violet-500" />;
    return <FileText className="w-5 h-5 text-blue-500" />;
  };

  // Get file download URL: if it's local static, append the base API url domain
  const getFileDownloadUrl = (url) => {
    if (url.startsWith('/uploads')) {
      const serverUrl = import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace('/api/v1', '').replace('/api', '')
        : 'http://localhost:5000';
      return `${serverUrl}${url}`;
    }
    return url;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 tracking-wide uppercase">
        <Link to="/projects" className="hover:text-slate-600 dark:hover:text-slate-200">Projects</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-600 dark:text-slate-200 truncate max-w-xs">{project.title}</span>
      </div>

      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/50 pb-6">
        <div className="flex items-start space-x-3.5">
          <div className="p-3 bg-primary-50 dark:bg-primary-950/40 text-primary-500 rounded-2xl shrink-0">
            <FolderKanban className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
              {project.title}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Created by {project.createdBy?.name || 'Admin'} • {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Status update select */}
        <div className="flex items-center space-x-3 self-start md:self-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Status:</span>
          {canUpdateStatus ? (
            <select
              value={statusInput}
              onChange={handleStatusChange}
              className={`px-4 py-2 rounded-xl text-xs font-bold border outline-none transition-all ${
                statusInput === 'Completed'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/35 dark:text-emerald-400 dark:border-emerald-900/50'
                  : statusInput === 'In-Progress'
                  ? 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/35 dark:text-violet-400 dark:border-violet-900/50'
                  : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
              }`}
            >
              <option value="Pending">Pending</option>
              <option value="In-Progress">In-Progress</option>
              <option value="Completed">Completed</option>
            </select>
          ) : (
            <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              project.status === 'Completed'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30'
                : project.status === 'In-Progress'
                ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/30'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
            }`}>
              {project.status}
            </span>
          )}
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Details Description & Attachments */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Scope details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
              <Activity className="w-4.5 h-4.5 text-primary-500" />
              <span>Project Scope & Specifications</span>
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
              {project.description}
            </p>
          </div>

          {/* Attachments Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
              <Paperclip className="w-4.5 h-4.5 text-primary-500" />
              <span>Project Attachments ({project.attachments.length})</span>
            </h3>
            
            {project.attachments.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 italic">No files attached to this project.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.attachments.map((file) => (
                  <div
                    key={file._id}
                    className="p-3.5 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/30 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="p-2 bg-white dark:bg-slate-900 rounded-lg shadow-xs">
                        {getAttachmentIcon(file.mimeType)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate" title={file.originalName}>
                          {file.originalName}
                        </p>
                        {file.size && (
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {Math.round(file.size / 1024)} KB
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0 ml-2">
                      <a
                        href={getFileDownloadUrl(file.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Download file"
                        download
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                      {user?.role === 'Admin' && (
                        <button
                          onClick={() => handleDeleteAttachment(file._id)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Remove attachment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right 1 Col: Timeline & Assigned Teammates */}
        <div className="space-y-8">
          
          {/* Timeline Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wide">Project Timeline</h3>
            <div className="space-y-4 text-xs">
              <div className="flex items-center space-x-3">
                <Calendar className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-slate-400 font-semibold">Start Date</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                    {new Date(project.startDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Calendar className="w-4 h-4 text-red-500" />
                <div>
                  <p className="text-slate-400 font-semibold">End Date (Deadline)</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                    {new Date(project.endDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Teammates Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wide">Assigned Teammates ({project.assignedUsers.length})</h3>
            
            {project.assignedUsers.length === 0 ? (
              <p className="text-xs text-slate-400 py-2 italic">No users assigned to this project yet.</p>
            ) : (
              <div className="space-y-3">
                {project.assignedUsers.map((item) => (
                  <div key={item._id} className="flex items-center justify-between p-2 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={item.avatar || 'https://api.dicebear.com/7.x/adventurer/svg'}
                        alt={item.name}
                        className="w-8 h-8 rounded-lg bg-slate-50 object-cover"
                      />
                      <div className="min-w-0 text-xs">
                        <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{item.name}</p>
                        <p className="text-slate-400 truncate">{item.email}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-primary-50 dark:bg-primary-950/20 text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase">
                      {item.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Standup Status Update Modal */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={handleCancelStatus}
        title={`Update Project Status: ${pendingStatus}`}
        size="md"
      >
        <form onSubmit={handleStatusSubmit} className="space-y-4">
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide uppercase">
              1. What I have done
            </label>
            <textarea
              placeholder="e.g. Completed API endpoint integrations and database configurations..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 min-h-[60px]"
              value={doneMsg}
              onChange={(e) => setDoneMsg(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide uppercase">
              2. What I am doing
            </label>
            <textarea
              placeholder="e.g. Setting up the project status change standup dialogs on the UI..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 min-h-[60px]"
              value={doingMsg}
              onChange={(e) => setDoingMsg(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide uppercase">
              3. What I will do
            </label>
            <textarea
              placeholder="e.g. Add unit and validation tests and verify client compiler..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 min-h-[60px]"
              value={willDoMsg}
              onChange={(e) => setWillDoMsg(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end items-center space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800/50">
            <button
              type="button"
              onClick={handleCancelStatus}
              className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={statusLoading}
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm rounded-xl shadow-md disabled:opacity-50 transition-all flex items-center space-x-2"
            >
              {statusLoading && <Spinner size="sm" className="border-t-white" />}
              <span>Save Status Update</span>
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default ProjectDetails;
