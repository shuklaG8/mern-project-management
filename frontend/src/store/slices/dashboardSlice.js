import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../services/api';

const initialState = {
  stats: {
    totalUsers: 0,
    totalProjects: 0,
    projectsByStatus: {
      pending: 0,
      inProgress: 0,
      completed: 0,
    },
    endingSoonProjects: [],
  },
  activityLogs: [],
  logsPagination: {
    total: 0,
    page: 1,
    limit: 15,
    pages: 1,
  },
  loading: false,
  error: null,
};

export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get('/dashboard/stats');
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch dashboard stats');
    }
  }
);

export const fetchActivityLogs = createAsyncThunk(
  'dashboard/fetchActivity',
  async ({ page = 1, limit = 15 } = {}, { rejectWithValue }) => {
    try {
      const response = await API.get(`/dashboard/activity?page=${page}&limit=${limit}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch activity logs');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Stats
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Logs
      .addCase(fetchActivityLogs.fulfilled, (state, action) => {
        state.activityLogs = action.payload.logs;
        state.logsPagination = action.payload.pagination;
      });
  },
});

export default dashboardSlice.reducer;
