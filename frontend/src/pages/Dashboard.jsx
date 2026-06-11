import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Users as UsersIcon,
  FolderKanban,
  Clock,
  Calendar,
  AlertTriangle,
  History,
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchDashboardStats, fetchActivityLogs } from '../store/slices/dashboardSlice';
import { setFilters } from '../store/slices/projectSlice';
import useAuth from '../hooks/useAuth';
import { Spinner } from '../components/Loader';
import Modal from '../components/Modal';

const monthlyData = [
  { month: 'Jan', tasks: 37, completed: 23 },
  { month: 'Feb', tasks: 30, completed: 17 },
  { month: 'Mar', tasks: 20, completed: 10 },
  { month: 'Apr', tasks: 30, completed: 20 },
  { month: 'May', tasks: 17, completed: 10 },
  { month: 'Jun', tasks: 33, completed: 22 },
  { month: 'Jul', tasks: 35, completed: 23 },
  { month: 'Aug', tasks: 35, completed: 25 },
  { month: 'Sep', tasks: 50, completed: 40 },
  { month: 'Oct', tasks: 45, completed: 35 },
  { month: 'Nov', tasks: 37, completed: 27 },
  { month: 'Dec', tasks: 35, completed: 25 },
];

export const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { stats, activityLogs, logsPagination, loading } = useSelector((state) => state.dashboard);
  const { user, isAdmin } = useAuth();
  
  const [selectedLog, setSelectedLog] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(7);
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e) => {
    const svgRect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - svgRect.left) / svgRect.width) * 600;
    const clampedX = Math.max(50, Math.min(550, x));
    const step = 500 / 11;
    const index = Math.round((clampedX - 50) / step);
    const safeIndex = Math.max(0, Math.min(11, index));
    setHoveredIndex(safeIndex);
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
  };

  const handleStatusFilterClick = (status) => {
    dispatch(setFilters({ status }));
    navigate('/projects');
  };

  const handleTotalProjectsClick = () => {
    dispatch(setFilters({ status: '' })); // Clear any status filter to show all projects
    navigate('/projects');
  };

  const handleUsersClick = () => {
    if (isAdmin) {
      navigate('/users');
    }
  };

  const handleInProgressClick = () => {
    navigate('/updates/in-progress');
  };

  const handlePendingClick = () => {
    navigate('/updates/pending');
  };

  useEffect(() => {
    dispatch(fetchDashboardStats());
    if (user && user.role === 'Admin') {
      dispatch(fetchActivityLogs({ page: 1, limit: 2 }));
    }
  }, [dispatch, user]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= logsPagination.pages) {
      dispatch(fetchActivityLogs({ page: newPage, limit: 2 }));
    }
  };

  if (loading && !stats.totalProjects) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const { totalUsers, totalProjects, projectsByStatus, endingSoonProjects } = stats;
  const { pending, inProgress, completed } = projectsByStatus;

  // Calculation for Chart
  const totalCounts = pending + inProgress + completed;
  const pendingPercent = totalCounts ? Math.round((pending / totalCounts) * 100) : 0;
  const inProgressPercent = totalCounts ? Math.round((inProgress / totalCounts) * 100) : 0;
  const completedPercent = totalCounts ? Math.round((completed / totalCounts) * 100) : 0;

  // Donut Chart Configuration
  const radius = 40;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;

  // Stroke Dashoffsets
  const completedOffset = circumference - (completedPercent / 100) * circumference;
  const inProgressOffset = circumference - (inProgressPercent / 100) * circumference;
  const pendingOffset = circumference - (pendingPercent / 100) * circumference;

  const completedAngle = (completedPercent / 100) * 360;
  const inProgressAngle = (inProgressPercent / 100) * 360;
  
  const completedRotation = -90;
  const inProgressRotation = -90 + completedAngle;
  const pendingRotation = -90 + completedAngle + inProgressAngle;

  const dataList = stats.monthlyData && stats.monthlyData.length === 12 
    ? stats.monthlyData 
    : monthlyData;

  const points = dataList.map((d, i) => {
    const x = 50 + i * (500 / 11);
    const maxVal = 60;
    const clampedTasks = Math.min(maxVal, Math.max(0, d.tasks));
    const clampedCompleted = Math.min(maxVal, Math.max(0, d.completed));
    const yTasks = 210 - (clampedTasks / maxVal) * 180;
    const yCompleted = 210 - (clampedCompleted / maxVal) * 180;
    return { x, yTasks, yCompleted };
  });

  const getBezierPath = (key) => {
    if (points.length === 0) return '';
    let path = `M ${points[0].x},${points[0][key]}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX1 = p0.x + 15;
      const cpY1 = p0[key];
      const cpX2 = p1.x - 15;
      const cpY2 = p1[key];
      path += ` C ${cpX1},${cpY1} ${cpX2},${cpY2} ${p1.x},${p1[key]}`;
    }
    return path;
  };

  const getAreaPath = (key) => {
    const linePath = getBezierPath(key);
    if (!linePath) return '';
    return `${linePath} L 550,210 L 50,210 Z`;
  };

  const activeData = dataList[hoveredIndex] || dataList[7];
  const activeX = 50 + hoveredIndex * (500 / 11);
  const activeYTasks = points[hoveredIndex] ? points[hoveredIndex].yTasks : 105;
  const activeYCompleted = points[hoveredIndex] ? points[hoveredIndex].yCompleted : 135;
  const tooltipX = hoveredIndex >= 6 ? activeX - 115 : activeX + 15;

  const getDaysRemaining = (endDateStr) => {
    const end = new Date(endDateStr);
    const today = new Date();
    // Set hours to 0 to compare exact days
    end.setHours(0,0,0,0);
    today.setHours(0,0,0,0);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getLogIcon = (action) => {
    switch (action) {
      case 'USER_LOGIN':
      case 'USER_SIGNUP':
        return <UsersIcon className="w-4 h-4 text-emerald-500" />;
      case 'PROJECT_CREATE':
        return <FolderKanban className="w-4 h-4 text-primary-500" />;
      case 'PROJECT_STATUS_UPDATE':
        return <Activity className="w-4 h-4 text-amber-500" />;
      default:
        return <History className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Hello, {user?.name} 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isAdmin 
              ? 'Here is your organization analytics overview.' 
              : 'Here are the project deadlines assigned to you.'}
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-xl px-4 py-2.5">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        
        {/* KPI: Total Projects */}
        <div
          onClick={handleTotalProjectsClick}
          className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md hover:scale-[1.02] hover:border-primary-300 dark:hover:border-primary-900/50 transition-all group"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide group-hover:text-primary-500 transition-colors">Total Projects</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{totalProjects}</h3>
          </div>
          <div className="p-3 bg-primary-50 dark:bg-primary-950/30 rounded-xl text-primary-500 group-hover:bg-primary-100 dark:group-hover:bg-primary-950/50 transition-colors">
            <FolderKanban className="w-6 h-6" />
          </div>
        </div>

        {/* KPI: Teammates / Users */}
        <div
          onClick={handleUsersClick}
          className={`bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm flex items-center justify-between transition-all ${
            isAdmin 
              ? 'cursor-pointer hover:shadow-md hover:scale-[1.02] hover:border-emerald-300 dark:hover:border-emerald-900/50 group' 
              : ''
          }`}
        >
          <div className="space-y-1">
            <span className={`text-xs font-semibold text-slate-400 uppercase tracking-wide ${
              isAdmin ? 'group-hover:text-emerald-500 transition-colors' : ''
            }`}>
              {isAdmin ? 'Total Users' : 'Teammates'}
            </span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{totalUsers}</h3>
          </div>
          <div className={`p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl text-emerald-500 ${
            isAdmin ? 'group-hover:bg-emerald-100 dark:group-hover:bg-emerald-950/50 transition-colors' : ''
          }`}>
            <UsersIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Status: Pending */}
        <div
          onClick={handlePendingClick}
          className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md hover:scale-[1.02] hover:border-slate-300 dark:hover:border-slate-700 transition-all group"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide group-hover:text-primary-500 transition-colors">Pending</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{pending}</h3>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-500 group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Status: In Progress */}
        <div
          onClick={handleInProgressClick}
          className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md hover:scale-[1.02] hover:border-violet-300 dark:hover:border-violet-900/50 transition-all group"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide group-hover:text-violet-500 transition-colors">In Progress</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{inProgress}</h3>
          </div>
          <div className="p-3 bg-violet-50 dark:bg-violet-950/30 rounded-xl text-violet-500 group-hover:bg-violet-100 dark:group-hover:bg-violet-950/50 transition-colors">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* Status: Completed */}
        <div
          onClick={() => handleStatusFilterClick('Completed')}
          className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md hover:scale-[1.02] hover:border-emerald-300 dark:hover:border-emerald-900/50 transition-all group"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide group-hover:text-emerald-500 transition-colors">Completed</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{completed}</h3>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl text-emerald-500 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-950/50 transition-colors">
            <Clock className="w-6 h-6 text-emerald-500" />
          </div>
        </div>

      </div>      {/* Row 1: Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Chart: Project Analytics */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">Project Analytics</h3>
              <p className="text-xs text-slate-400 mt-0.5">Task completion and project progress over time</p>
            </div>
            <div>
              <select className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-600 dark:text-slate-200 focus:outline-none hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer shadow-sm">
                <option>This Month</option>
                <option>This Quarter</option>
                <option>This Year</option>
              </select>
            </div>
          </div>

          {/* Area Chart Container */}
          <div className="relative w-full h-64 mt-6">
            <svg 
              className="w-full h-full cursor-crosshair select-none" 
              viewBox="0 0 600 250" 
              preserveAspectRatio="none"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <defs>
                <linearGradient id="violetGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.45"/>
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0"/>
                </linearGradient>
                <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.45"/>
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0"/>
                </linearGradient>
              </defs>

              {/* Y-Axis Grid Lines */}
              <line x1="50" y1="30" x2="550" y2="30" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/60" />
              <line x1="50" y1="75" x2="550" y2="75" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/60" />
              <line x1="50" y1="120" x2="550" y2="120" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/60" />
              <line x1="50" y1="165" x2="550" y2="165" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/60" />
              <line x1="50" y1="210" x2="550" y2="210" stroke="#e2e8f0" className="dark:stroke-slate-800" />

              {/* Y-Axis Labels */}
              <text x="30" y="34" className="text-[10px] font-bold fill-slate-400">60</text>
              <text x="30" y="79" className="text-[10px] font-bold fill-slate-400">45</text>
              <text x="30" y="124" className="text-[10px] font-bold fill-slate-400">30</text>
              <text x="30" y="169" className="text-[10px] font-bold fill-slate-400">15</text>
              <text x="30" y="214" className="text-[10px] font-bold fill-slate-400">0</text>

              {/* X-Axis Labels */}
              <text x="50" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Jan</text>
              <text x="95.5" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Feb</text>
              <text x="140.9" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Mar</text>
              <text x="186.4" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Apr</text>
              <text x="231.8" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">May</text>
              <text x="277.3" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Jun</text>
              <text x="322.7" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Jul</text>
              <text x="368.2" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Aug</text>
              <text x="413.6" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Sep</text>
              <text x="459.1" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Oct</text>
              <text x="504.5" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Nov</text>
              <text x="550" y="232" className="text-[10px] font-bold fill-slate-400" textAnchor="middle">Dec</text>

              {/* Shaded Areas */}
              <path
                d="M 50,100 Q 95.5,120 140.9,150 T 186.4,120 T 231.8,160 T 277.3,110 T 322.7,105 T 368.2,105 T 413.6,60 T 459.1,75 T 504.5,100 T 550,105 L 550,210 L 50,210 Z"
                fill="url(#violetGradient)"
              />
              <path
                d="M 50,140 Q 95.5,160 140.9,180 T 186.4,150 T 231.8,180 T 277.3,145 T 322.7,140 T 368.2,135 T 413.6,90 T 459.1,105 T 504.5,130 T 550,135 L 550,210 L 50,210 Z"
                fill="url(#greenGradient)"
              />

              {/* Shaded Areas */}
              {getAreaPath('yTasks') && (
                <path
                  d={getAreaPath('yTasks')}
                  fill="url(#violetGradient)"
                  className="transition-all duration-300"
                />
              )}
              {getAreaPath('yCompleted') && (
                <path
                  d={getAreaPath('yCompleted')}
                  fill="url(#greenGradient)"
                  className="transition-all duration-300"
                />
              )}

              {/* Line Paths */}
              {getBezierPath('yTasks') && (
                <path
                  d={getBezierPath('yTasks')}
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
              )}
              {getBezierPath('yCompleted') && (
                <path
                  d={getBezierPath('yCompleted')}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
              )}

              {/* Guide Line, Dots, and Tooltip only shown on hover */}
              {isHovering && (
                <>
                  {/* Dynamic Vertical Guide Line */}
                  <line 
                    x1={activeX} 
                    y1="30" 
                    x2={activeX} 
                    y2="210" 
                    stroke="#cbd5e1" 
                    strokeWidth="1.5" 
                    strokeDasharray="4 4"
                    className="dark:stroke-slate-700 transition-all duration-150 ease-out"
                  />

                  {/* Dynamic Anchor Dots */}
                  <circle 
                    cx={activeX} 
                    cy={activeYTasks} 
                    r="6" 
                    fill="#8b5cf6" 
                    stroke="#ffffff" 
                    strokeWidth="2" 
                    className="transition-all duration-150 ease-out"
                  />
                  <circle 
                    cx={activeX} 
                    cy={activeYCompleted} 
                    r="6" 
                    fill="#10b981" 
                    stroke="#ffffff" 
                    strokeWidth="2" 
                    className="transition-all duration-150 ease-out"
                  />

                  {/* Dynamic Tooltip Card */}
                  <g 
                    transform={`translate(${tooltipX}, 80)`} 
                    className="transition-all duration-150 ease-out pointer-events-none"
                  >
                    <rect 
                      width="100" 
                      height="65" 
                      rx="8" 
                      fill="#0b0f19" 
                      stroke="#ffffff" 
                      strokeWidth="1.5" 
                      filter="drop-shadow(0 10px 15px rgba(0, 0, 0, 0.4))"
                    />
                    <text x="12" y="20" fill="#ffffff" className="font-extrabold text-[12px] tracking-wide">{activeData.month}</text>
                    <text x="12" y="38" fill="#a78bfa" className="text-[10.5px] font-bold">tasks : {activeData.tasks}</text>
                    <text x="12" y="52" fill="#34d399" className="text-[10.5px] font-bold">completed : {activeData.completed}</text>
                  </g>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Right Chart: My Progress */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">My Progress</h3>
              <p className="text-xs text-slate-400 mt-0.5">Your task completion rate</p>
            </div>
            <button className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col items-center justify-center mt-6 space-y-6">
            
            {/* Pie/Donut Chart Wrapper */}
            <div className="relative w-full max-w-[280px] h-48 flex items-center justify-center">
              {totalCounts === 0 ? (
                <div className="w-44 h-44 flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-full">
                  <span className="text-xs">No project data</span>
                </div>
              ) : (
                <svg className="w-full h-full select-none" viewBox="0 0 240 140">
                  <circle cx="120" cy="70" r={radius} fill="transparent" stroke="#e2e8f0" strokeWidth={strokeWidth} className="dark:stroke-slate-800/40" />
                  
                  {/* Completed (Emerald) */}
                  {completedPercent > 0 && (
                    <circle
                      cx="120"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="#10b981"
                      strokeWidth={strokeWidth}
                      strokeDasharray={circumference}
                      strokeDashoffset={completedOffset}
                      strokeLinecap="round"
                      transform={`rotate(${completedRotation} 120 70)`}
                      className="cursor-pointer transition-all duration-300 hover:stroke-[11px]"
                      onClick={() => handleStatusFilterClick('Completed')}
                    />
                  )}

                  {/* In Progress (Orange) */}
                  {inProgressPercent > 0 && (
                    <circle
                      cx="120"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="#f59e0b"
                      strokeWidth={strokeWidth}
                      strokeDasharray={circumference}
                      strokeDashoffset={inProgressOffset}
                      strokeLinecap="round"
                      transform={`rotate(${inProgressRotation} 120 70)`}
                      className="cursor-pointer transition-all duration-300 hover:stroke-[11px]"
                      onClick={handleInProgressClick}
                    />
                  )}

                  {/* Pending / Not Started (Slate) */}
                  {pendingPercent > 0 && (
                    <circle
                      cx="120"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="#64748b"
                      strokeWidth={strokeWidth}
                      strokeDasharray={circumference}
                      strokeDashoffset={pendingOffset}
                      strokeLinecap="round"
                      transform={`rotate(${pendingRotation} 120 70)`}
                      className="cursor-pointer transition-all duration-300 hover:stroke-[11px]"
                      onClick={handlePendingClick}
                    />
                  )}

                  {/* Native SVG text labels - only render when percentage is greater than 0 */}
                  {completedPercent > 0 && (
                    <text 
                      x="15" 
                      y="30" 
                      fill="#10b981" 
                      className="text-[9.5px] font-extrabold tracking-wide dark:fill-emerald-400"
                    >
                      Completed {completedPercent}%
                    </text>
                  )}
                  
                  {inProgressPercent > 0 && (
                    <text 
                      x="15" 
                      y="118" 
                      fill="#f59e0b" 
                      className="text-[9.5px] font-extrabold tracking-wide dark:fill-amber-400"
                    >
                      In Progress {inProgressPercent}%
                    </text>
                  )}
                  
                  {pendingPercent > 0 && (
                    <text 
                      x="165" 
                      y="74" 
                      fill="#94a3b8" 
                      className="text-[9.5px] font-extrabold tracking-wide dark:fill-slate-400"
                    >
                      Not Started
                    </text>
                  )}
                </svg>
              )}
            </div>

            {/* Interactive Legend List */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold">
              <button
                onClick={() => handleStatusFilterClick('Completed')}
                className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-350 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Completed</span>
              </button>
              <button
                onClick={handleInProgressClick}
                className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-350 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>In Progress</span>
              </button>
              <button
                onClick={handlePendingClick}
                className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-350 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span>Not Started</span>
              </button>
            </div>

            {/* Bottom Numerical Summary Stats */}
            <div className="grid grid-cols-3 gap-4 w-full pt-4 border-t border-slate-100 dark:border-slate-800/60 text-center">
              <button
                type="button"
                onClick={() => handleStatusFilterClick('Completed')}
                className="group flex flex-col items-center justify-center p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all cursor-pointer bg-transparent border-0 focus:outline-none"
              >
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-emerald-500 transition-colors">{completedPercent}%</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mt-0.5 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">Completed</p>
              </button>
              <button
                type="button"
                onClick={handleInProgressClick}
                className="group flex flex-col items-center justify-center p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all cursor-pointer bg-transparent border-0 focus:outline-none"
              >
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-amber-500 transition-colors">{inProgressPercent}%</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mt-0.5 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">In Progress</p>
              </button>
              <button
                type="button"
                onClick={handlePendingClick}
                className="group flex flex-col items-center justify-center p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all cursor-pointer bg-transparent border-0 focus:outline-none"
              >
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-slate-500 transition-colors">{pendingPercent}%</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mt-0.5 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">Not Started</p>
              </button>
            </div>

          </div>
        </div>

      </div>

      {/* Row 2: Secondary Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Deadlines */}
        <div className={isAdmin ? "lg:col-span-2 space-y-8" : "lg:col-span-3 space-y-8"}>
          {/* Deadlines Widget */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Upcoming Deadlines</h3>
                <p className="text-xs text-slate-400 mt-0.5">Projects ending within the next 7 days</p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/20 rounded-full flex items-center space-x-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Action Needed</span>
              </span>
            </div>

            {endingSoonProjects.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                <p className="text-xs">No urgent deadlines in the next 7 days</p>
              </div>
            ) : (
              <div className="space-y-3">
                {endingSoonProjects.map((proj) => {
                  const daysLeft = getDaysRemaining(proj.endDate);
                  const isCritical = daysLeft <= 2;
                  return (
                    <Link
                      key={proj._id}
                      to={`/projects/${proj._id}`}
                      className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 hover:border-slate-200 dark:hover:border-slate-700 transition-all block cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="font-bold text-slate-800 dark:text-slate-200 hover:text-primary-600 text-sm transition-colors">
                          {proj.title}
                        </span>
                        <div className="flex items-center space-x-2 text-xs text-slate-400">
                          <span>Status:</span>
                          <span className={`px-1.5 py-0.5 rounded font-semibold text-[10px] ${
                            proj.status === 'In-Progress' 
                              ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400' 
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}>
                            {proj.status}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 self-start sm:self-auto">
                        <span className={`px-3 py-1.5 rounded-xl font-bold text-xs ${
                          isCritical
                            ? 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400'
                            : 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400'
                        }`}>
                          {daysLeft === 0 ? 'Today' : daysLeft === 1 ? '1 day left' : `${daysLeft} days left`}
                        </span>
                        <div
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Activity Logs (Admin Only) */}
        {isAdmin && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">System Activity Feed</h3>
              <p className="text-xs text-slate-400 mt-0.5">Real-time audit log of operations</p>
            </div>

            {activityLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No recent actions logged</p>
            ) : (
              <>
                <div className="space-y-4">
                  {activityLogs.map((log) => {
                    const hasStandup = !!(log.done || log.doing || log.willDo);
                    return (
                      <div
                        key={log._id}
                        onClick={() => hasStandup && setSelectedLog(log)}
                        className={`flex items-start space-x-3 text-xs p-2 rounded-xl transition-all ${
                          hasStandup
                            ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 border border-transparent hover:border-slate-100 dark:hover:border-slate-800/50'
                            : ''
                        }`}
                      >
                        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg shrink-0 mt-0.5">
                          {getLogIcon(log.action)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-700 dark:text-slate-300">
                            {log.details}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            by {log.user?.name || 'Anonymous'} • {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {hasStandup && (
                              <span className="ml-2 text-[10px] text-primary-500 font-bold hover:underline">
                                • Click to view Scrum report
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {logsPagination.pages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-100 dark:border-slate-800/50 pt-4 mt-4 gap-3">
                    <span className="text-[11px] text-slate-500 text-center sm:text-left">
                      Page {logsPagination.page} of {logsPagination.pages} ({logsPagination.total} total logs)
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => handlePageChange(logsPagination.page - 1)}
                        disabled={logsPagination.page === 1}
                        className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        title="Previous Page"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePageChange(logsPagination.page + 1)}
                        disabled={logsPagination.page === logsPagination.pages}
                        className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        title="Next Page"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

      </div>

      {/* Log Standup Details Modal */}
      <Modal
        isOpen={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        title="Scrum Update Details"
        size="md"
      >
        {selectedLog && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 dark:border-slate-800/50 pb-3">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {selectedLog.details}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Submitted by {selectedLog.user?.name || 'Anonymous'} ({selectedLog.user?.email || 'N/A'}) • {new Date(selectedLog.timestamp).toLocaleString()}
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                  What Was Done
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 leading-relaxed whitespace-pre-wrap">
                  {selectedLog.done || 'No details provided.'}
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                  What Is Being Done
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 leading-relaxed whitespace-pre-wrap">
                  {selectedLog.doing || 'No details provided.'}
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                  What Will Be Done Next
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 leading-relaxed whitespace-pre-wrap">
                  {selectedLog.willDo || 'No details provided.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all"
              >
                Close Report
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

export default Dashboard;
