import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Activity, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import API from '../services/api';
import { Spinner } from '../components/Loader';

export const StatusUpdates = () => {
  const { status } = useParams();
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  // Map route param to backend status value
  const getApiStatus = (statusParam) => {
    if (!statusParam) return 'In-Progress';
    const lower = statusParam.toLowerCase();
    if (lower === 'pending') return 'Pending';
    return 'In-Progress';
  };

  const apiStatus = getApiStatus(status);

  // Reset page when status parameter changes
  useEffect(() => {
    setTimeout(() => {
      setPage(1);
    }, 0);
  }, [status]);

  useEffect(() => {
    let active = true;
    setTimeout(() => {
      setLoading(true);
      setError(null);
    }, 0);
    API.get(`/dashboard/activity?status=${apiStatus}&page=${page}&limit=10`)
      .then((res) => {
        if (!active) return;
        if (res.data && res.data.success) {
          setLogs(res.data.data.logs || []);
          setPagination(res.data.data.pagination || { page, limit: 10, pages: 1, total: 0 });
        } else {
          setError('Failed to load status updates.');
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Error fetching status updates:', err);
        setError(err.message || 'Error occurred while loading status updates.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiStatus, page, refetchTrigger]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPage(newPage);
    }
  };

  const handleRefetch = () => {
    setRefetchTrigger((prev) => prev + 1);
  };

  const formatTimestamp = (timestampStr) => {
    const date = new Date(timestampStr);
    return date.toLocaleString(undefined, {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors shadow-xs"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2.5">
              {apiStatus === 'In-Progress' ? (
                <>
                  <Activity className="w-6 h-6 text-violet-500" />
                  <span>In-Progress Updates</span>
                </>
              ) : (
                <>
                  <Clock className="w-6 h-6 text-amber-500" />
                  <span>Pending Updates</span>
                </>
              )}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {apiStatus === 'In-Progress'
                ? 'Standup reports and active work updates submitted by team members.'
                : 'Scrum status reports outlining blockers and why these projects are pending.'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-xl px-4 py-2.5 self-start sm:self-auto">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>{pagination.total} Updates Total</span>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="p-8 text-center border border-red-200 dark:border-red-900/40 bg-red-50/20 dark:bg-red-950/10 rounded-2xl text-red-600 dark:text-red-400">
          <p className="text-sm font-semibold">{error}</p>
          <button
            onClick={handleRefetch}
            className="mt-4 px-4 py-2 bg-red-650 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            Try Again
          </button>
        </div>
      ) : logs.length === 0 ? (
        <div className="p-16 text-center border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl text-slate-400">
          {apiStatus === 'In-Progress' ? (
            <Activity className="w-10 h-10 mx-auto mb-3 text-slate-300 dark:text-slate-700" />
          ) : (
            <Clock className="w-10 h-10 mx-auto mb-3 text-slate-300 dark:text-slate-700" />
          )}
          <p className="text-sm font-semibold">No updates found</p>
          <p className="text-xs text-slate-500 mt-1">There are no standup updates logged for this status yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {logs.map((log) => (
            <div
              key={log._id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col space-y-6 transition-all duration-300 hover:border-slate-700"
            >
              {/* Card Header */}
              <div className="border-b border-slate-800/80 pb-4">
                <h3 className="text-base sm:text-lg font-bold text-slate-100 leading-snug">
                  {log.details}
                </h3>
                <p className="text-xs text-slate-400 mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-slate-300">Submitted by</span>
                  <span className="font-bold text-slate-200">{log.user?.name || 'Anonymous User'}</span>
                  <span>({log.user?.email || 'N/A'})</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400">{formatTimestamp(log.timestamp)}</span>
                </p>
              </div>

              {/* Card Body (Standup Layout) */}
              <div className="grid grid-cols-1 gap-5">
                <div className="space-y-2">
                  <h4 className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-widest">
                    What Was Done
                  </h4>
                  <div className="text-xs text-slate-300 bg-slate-950/45 p-4 rounded-xl border border-slate-800/60 leading-relaxed whitespace-pre-wrap">
                    {log.done || 'No details provided.'}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-widest">
                    What Is Being Done
                  </h4>
                  <div className="text-xs text-slate-300 bg-slate-950/45 p-4 rounded-xl border border-slate-800/60 leading-relaxed whitespace-pre-wrap">
                    {log.doing || 'No details provided.'}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-widest">
                    What Will Be Done Next
                  </h4>
                  <div className="text-xs text-slate-300 bg-slate-950/45 p-4 rounded-xl border border-slate-800/60 leading-relaxed whitespace-pre-wrap">
                    {log.willDo || 'No details provided.'}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-200 dark:border-slate-800/60 pt-6 mt-6 gap-4">
              <span className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left font-medium">
                Showing page <span className="font-bold text-slate-700 dark:text-slate-300">{pagination.page}</span> of <span className="font-bold text-slate-700 dark:text-slate-300">{pagination.pages}</span> ({pagination.total} total updates)
              </span>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-40 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all font-semibold text-xs flex items-center space-x-1"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-40 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all font-semibold text-xs flex items-center space-x-1"
                  title="Next Page"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StatusUpdates;
