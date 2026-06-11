
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div
      className={`animate-spin rounded-full border-t-primary-500 border-r-transparent border-b-primary-500 border-l-transparent ${sizeClasses[size]} ${className}`}
      role="status"
    />
  );
};

export const PageLoader = () => {
  return (
    <div className="fixed inset-0 bg-slate-50/50 dark:bg-slate-950/50 backdrop-blur-sm flex flex-col items-center justify-center z-50">
      <Spinner size="lg" />
      <span className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
        Loading workspace...
      </span>
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 animate-pulse">
      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
    </div>
  );
};

export const TableRowSkeleton = ({ cols = 5 }) => {
  return (
    <tr className="animate-pulse border-b border-slate-100 dark:border-slate-800/50">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
        </td>
      ))}
    </tr>
  );
};
export default PageLoader;
