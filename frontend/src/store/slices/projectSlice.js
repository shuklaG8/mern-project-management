import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../services/api';

const initialState = {
  projects: [],
  selectedProject: null,
  filters: {
    search: '',
    status: '',
  },
  pagination: {
    total: 0,
    page: 1,
    limit: 5,
    pages: 1,
  },
  loading: false,
  success: false,
  error: null,
};

export const fetchProjects = createAsyncThunk(
  'projects/fetchAll',
  async ({ search = '', status = '', page = 1, limit = 5 } = {}, { rejectWithValue }) => {
    try {
      const response = await API.get(
        `/projects?search=${search}&status=${status}&page=${page}&limit=${limit}`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch projects');
    }
  }
);

export const fetchProjectById = createAsyncThunk(
  'projects/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await API.get(`/projects/${id}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch project details');
    }
  }
);

export const createProject = createAsyncThunk(
  'projects/create',
  async (formData, { rejectWithValue }) => {
    try {
      // Must configure multipart header for file uploads
      const response = await API.post('/projects', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create project');
    }
  }
);

export const updateProject = createAsyncThunk(
  'projects/update',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await API.put(`/projects/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update project');
    }
  }
);

export const deleteProject = createAsyncThunk(
  'projects/delete',
  async (id, { rejectWithValue }) => {
    try {
      await API.delete(`/projects/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete project');
    }
  }
);

export const updateProjectStatus = createAsyncThunk(
  'projects/updateStatus',
  async ({ projectId, status, doing, done, willDo }, { rejectWithValue }) => {
    try {
      const response = await API.patch('/projects/status', { projectId, status, doing, done, willDo });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update project status');
    }
  }
);

export const removeAttachment = createAsyncThunk(
  'projects/removeAttachment',
  async ({ projectId, attachmentId }, { rejectWithValue }) => {
    try {
      const response = await API.delete(`/projects/${projectId}/attachments/${attachmentId}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to remove attachment');
    }
  }
);

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    clearProjectStatus: (state) => {
      state.error = null;
      state.success = false;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = { search: '', status: '' };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload.projects;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Single
      .addCase(fetchProjectById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProject = action.payload;
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create
      .addCase(createProject.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.projects.unshift(action.payload);
      })
      .addCase(createProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update
      .addCase(updateProject.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const index = state.projects.findIndex((p) => p._id === action.payload._id);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
        if (state.selectedProject?._id === action.payload._id) {
          state.selectedProject = action.payload;
        }
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete
      .addCase(deleteProject.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.loading = false;
        state.success = false;
        state.projects = state.projects.filter((p) => p._id !== action.payload);
      })
      .addCase(deleteProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Status
      .addCase(updateProjectStatus.fulfilled, (state, action) => {
        const index = state.projects.findIndex((p) => p._id === action.payload._id);
        if (index !== -1) {
          state.projects[index].status = action.payload.status;
        }
        if (state.selectedProject?._id === action.payload._id) {
          state.selectedProject.status = action.payload.status;
        }
      })

      // Remove Attachment
      .addCase(removeAttachment.fulfilled, (state, action) => {
        if (state.selectedProject?._id === action.payload._id) {
          state.selectedProject.attachments = action.payload.attachments;
        }
      });
  },
});

export const { clearProjectStatus, setFilters, resetFilters } = projectSlice.actions;
export default projectSlice.reducer;
