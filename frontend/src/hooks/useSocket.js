import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';
import { fetchProjects } from '../store/slices/projectSlice';
import { fetchDashboardStats } from '../store/slices/dashboardSlice';

export const useSocket = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

    // Connect socket passing handshake queries
    const socket = io(socketUrl, {
      query: {
        userId: user._id,
        role: user.role,
      },
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 Socket connected successfully');
    });

    // Listen to notification broadcasts
    socket.on('notification', (data) => {
      // Trigger user toast alert
      toast.info(data.message, {
        position: 'top-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: localStorage.getItem('theme') || 'light',
      });

      // Dynamically refresh states depending on context
      if (data.type === 'STATUS_UPDATED' || data.type === 'PROJECT_ASSIGNED' || data.type === 'PROJECT_UPDATED') {
        dispatch(fetchProjects());
        dispatch(fetchDashboardStats());
      }
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    // Clean up
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user, dispatch]);
};

export default useSocket;
