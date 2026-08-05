import axios from "axios";

// ============================================
// BASE URLS
// ============================================

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://97.74.90.66:8000";

const PLATFORM_USERS_BASE_URL = "https://jansetu.leadtech.in";

// ============================================
// MAIN API CLIENT (for port 8000 APIs)
// ============================================

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Token interceptor for main API client
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================
// PLATFORM USERS API CLIENT (for jansetu.leadtech.in)
// ============================================

export const platformUsersClient = axios.create({
  baseURL: PLATFORM_USERS_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Token interceptor for platform users client
platformUsersClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================
// AUTH API
// ============================================

export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post("/auth/login", {
      email,
      password,
    });
    return response.data;
  },
};

// ============================================
// HIERARCHY API (Generic CRUD Factory)
// ============================================

const createHierarchyAPI = (basePath: string) => ({
  getAll: async () => {
    const response = await apiClient.get(basePath);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`${basePath}${id}/`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await apiClient.post(basePath, data);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await apiClient.put(`${basePath}${id}/`, data);
    return response.data;
  },

  delete: async (id: string, softDelete: boolean = true) => {
    const response = await apiClient.delete(
      `${basePath}${id}/?soft_delete=${softDelete}`
    );
    return response.data;
  },

  getChildren: async (parentId: string, childEndpoint: string) => {
    const response = await apiClient.get(
      `${basePath}${parentId}/${childEndpoint}`
    );
    return response.data;
  },
});

export const hierarchyAPI = {
  countries: createHierarchyAPI("/api/v1/hierarchy/countries/"),
  states: createHierarchyAPI("/api/v1/hierarchy/states/"),
  pcDistricts: createHierarchyAPI("/api/v1/hierarchy/pc-districts/"),
  assemblies: createHierarchyAPI("/api/v1/hierarchy/assemblies/"),
  blocks: createHierarchyAPI("/api/v1/hierarchy/blocks/"),
  panchayatWards: createHierarchyAPI("/api/v1/hierarchy/panchayat-wards/"),
  pollingBooths: createHierarchyAPI("/api/v1/hierarchy/polling-booths/"),
};

// ============================================
// PLATFORM ADMIN API
// ============================================

export const platformAdminAPI = {
  // Get all platform admins (with pagination)
  getAll: async (skip: number = 0, limit: number = 100) => {
    const response = await apiClient.get(`/platform-admins/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  // Get single platform admin by ID
  getById: async (id: string) => {
    const response = await apiClient.get(`/platform-admins/${id}`);
    return response.data;
  },

  // Create new platform admin
  create: async (data: { full_name: string; email: string; phone: string; password: string; profile_image?: string }) => {
    const response = await apiClient.post('/platform-admins/', data);
    return response.data;
  },

  // Update platform admin (PATCH)
  update: async (id: string, data: { full_name?: string; email?: string; phone?: string; profile_image?: string }) => {
    const response = await apiClient.patch(`/platform-admins/${id}`, data);
    return response.data;
  },

  // Soft delete platform admin
  softDelete: async (id: string) => {
    const response = await apiClient.delete(`/platform-admins/${id}`);
    return response.data;
  },

  // Permanent delete platform admin
  permanentDelete: async (id: string) => {
    const response = await apiClient.delete(`/platform-admins/${id}/permanent`);
    return response.data;
  },

  // Activate platform admin
  activate: async (id: string) => {
    const response = await apiClient.patch(`/platform-admins/${id}/activate`);
    return response.data;
  },

  // Deactivate platform admin
  deactivate: async (id: string) => {
    const response = await apiClient.patch(`/platform-admins/${id}/deactivate`);
    return response.data;
  },
};

// ============================================
// PLATFORM USERS API
// ============================================

export const platformUsersAPI = {
  // Get all platform users (with pagination)
  getAll: async (skip: number = 0, limit: number = 10) => {
    const response = await platformUsersClient.get(`/platform-users/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  // Get total count of platform users
  getCount: async () => {
    const response = await platformUsersClient.get('/platform-users/count');
    return response.data;
  },

  // Get single platform user by ID
  getById: async (id: string) => {
    const response = await platformUsersClient.get(`/platform-users/${id}`);
    return response.data;
  },

  // Create new platform user
  create: async (data: {
    full_name: string;
    email: string;
    phone: string;
    employee_id?: string;
    profile_image?: string;
    password: string;
    permissions?: string[];
  }) => {
    const response = await platformUsersClient.post('/platform-users/', data);
    return response.data;
  },

  // Update platform user (PUT)
  update: async (id: string, data: {
    full_name?: string;
    email?: string;
    phone?: string;
    employee_id?: string;
    profile_image?: string;
  }) => {
    const response = await platformUsersClient.put(`/platform-users/${id}`, data);
    return response.data;
  },

  // Delete platform user (soft delete)
  delete: async (id: string) => {
    const response = await platformUsersClient.delete(`/platform-users/${id}`);
    return response.data;
  },

  // Restore platform user
  restore: async (id: string) => {
    const response = await platformUsersClient.patch(`/platform-users/${id}/restore`);
    return response.data;
  },

  // Change password
  changePassword: async (id: string, data: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }) => {
    const response = await platformUsersClient.patch(`/platform-users/${id}/change-password`, data);
    return response.data;
  },
};

// ============================================
// CLIENTS API
// ============================================

export const clientsAPI = {
  // Get all clients (with pagination)
  getAll: async (skip: number = 0, limit: number = 10) => {
    const response = await platformUsersClient.get(`/clients/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  // Get single client by ID
  getById: async (id: string) => {
    const response = await platformUsersClient.get(`/clients/${id}`);
    return response.data;
  },

  // Create new client
  create: async (data: {
    client_code: string;
    client_name: string;
    party?: string;
    email: string;
    phone?: string;
    is_mp?: boolean;
    is_mla?: boolean;
    is_minister?: boolean;
    is_party_president?: boolean;
    constituency?: string;
    office_address?: string;
    state?: string;
    district?: string;
    city?: string;
    pincode?: string;
    office_logo?: string;
    office_banner?: string;
    description?: string;
    ministries?: string[];
  }) => {
    const response = await platformUsersClient.post('/clients/', data);
    return response.data;
  },

  // Update client (PUT)
  update: async (id: string, data: {
    client_code?: string;
    client_name?: string;
    party?: string;
    email?: string;
    phone?: string;
    is_mp?: boolean;
    is_mla?: boolean;
    is_minister?: boolean;
    is_party_president?: boolean;
    constituency?: string;
    office_address?: string;
    state?: string;
    district?: string;
    city?: string;
    pincode?: string;
    office_logo?: string;
    office_banner?: string;
    description?: string;
    ministries?: string[];
  }) => {
    const response = await platformUsersClient.put(`/clients/${id}`, data);
    return response.data;
  },

  // Delete client (soft delete)
  delete: async (id: string) => {
    const response = await platformUsersClient.delete(`/clients/${id}`);
    return response.data;
  },

  // Restore client
  restore: async (id: string) => {
    const response = await platformUsersClient.patch(`/clients/${id}/restore`);
    return response.data;
  },

  // Get client ministries
  getMinistries: async (id: string) => {
    const response = await platformUsersClient.get(`/clients/${id}/ministries`);
    return response.data;
  },
};

// ============================================
// CLIENT ADMINS API
// ============================================

export const clientAdminsAPI = {
  // Get all client admins (with pagination)
  getAll: async (skip: number = 0, limit: number = 10) => {
    const response = await platformUsersClient.get(`/client-admins/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  // Get total count of client admins
  getCount: async () => {
    const response = await platformUsersClient.get('/client-admins/count');
    return response.data;
  },

  // Get single client admin by ID
  getById: async (id: string) => {
    const response = await platformUsersClient.get(`/client-admins/${id}`);
    return response.data;
  },

  // Create new client admin
  create: async (data: {
    client_id: string;
    full_name: string;
    email: string;
    password: string;
    phone?: string;
    employee_id?: string;
    profile_image?: string;
  }) => {
    const response = await platformUsersClient.post('/client-admins/', data);
    return response.data;
  },

  // Update client admin (PUT)
  update: async (id: string, data: {
    full_name?: string;
    email?: string;
    phone?: string;
    employee_id?: string;
    profile_image?: string;
  }) => {
    const response = await platformUsersClient.put(`/client-admins/${id}`, data);
    return response.data;
  },

  // Delete client admin (soft delete)
  delete: async (id: string) => {
    const response = await platformUsersClient.delete(`/client-admins/${id}`);
    return response.data;
  },

  // Restore client admin
  restore: async (id: string) => {
    const response = await platformUsersClient.patch(`/client-admins/${id}/restore`);
    return response.data;
  },

  // Change password
  changePassword: async (id: string, data: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }) => {
    const response = await platformUsersClient.patch(`/client-admins/${id}/change-password`, data);
    return response.data;
  },
};

// ============================================
// SERVICES API
// ============================================

export const servicesAPI = {
  // Get all available services
  getAll: async () => {
    const response = await platformUsersClient.get('/services');
    return response.data;
  },

  // Get services assigned to a client
  getClientServices: async (clientId: string) => {
    const response = await platformUsersClient.get(`/clients/${clientId}/services`);
    return response.data;
  },

  // Assign services to a client
  assignServices: async (clientId: string, services: string[]) => {
    const response = await platformUsersClient.post(
      `/clients/${clientId}/services`,
      { services }
    );
    return response.data;
  },

  // Update client services (replace all)
  updateServices: async (clientId: string, services: string[]) => {
    const response = await platformUsersClient.put(
      `/clients/${clientId}/services`,
      { services }
    );
    return response.data;
  },

  // Remove all services from a client
  removeAllServices: async (clientId: string) => {
    const response = await platformUsersClient.delete(`/clients/${clientId}/services`);
    return response.data;
  },

  // Remove a specific service from a client
  removeService: async (clientId: string, serviceId: string) => {
    const response = await platformUsersClient.delete(
      `/clients/${clientId}/services/${serviceId}`
    );
    return response.data;
  },
};

// ============================================
// MLA-LAD FUND MANAGEMENT API (UPDATED)
// ============================================

// Helper to get client_id from localStorage
const getClientId = (): string | null => {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      return user.client_id || null;
    } catch {
      return null;
    }
  }
  return null;
};

// Types for MLA-LAD (matching the actual API)
export interface MlaLadProject {
  id: string;
  project_code: string;
  project_name: string;
  project_type: string | null;
  description: string | null;
  district_id: string | null;
  assembly_id: string | null;
  block_id: string | null;
  panchayat_ward_id: string | null;
  polling_booth_id: string | null;
  village: string | null;
  latitude: number | null;
  longitude: number | null;
  location_address: string | null;
  budget: number | null;
  allocated_amount: number | null;
  start_date: string | null;
  expected_completion: string | null;
  actual_completion: string | null;
  progress_percentage: number | null;
  project_status: string;
  client_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Additional fields returned from API (non-editable)
  district_name: string | null;
  assembly_name: string | null;
  block_name: string | null;
  panchayat_name: string | null;
  polling_booth_name: string | null;
  images?: { id: string; image_url: string }[];
}

export interface DashboardSummary {
  total_projects: number;
  planning: number;
  approved: number;
  in_progress: number;
  completed: number;
  on_hold: number;
  cancelled: number;
  total_budget: number;
  allocated_amount: number;
  remaining_budget: number;
  average_progress: number;
  projects_by_status: Record<string, number>;
  projects_by_type: Record<string, number>;
  projects_by_district: Record<string, number>;
}

export interface CreateMlaLadProjectData {
  project_code: string;
  project_name: string;
  project_type?: string | null;
  description?: string | null;
  district_id?: string | null;
  assembly_id?: string | null;
  block_id?: string | null;
  panchayat_ward_id?: string | null;
  polling_booth_id?: string | null;
  village?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  location_address?: string | null;
  budget?: number | null;
  allocated_amount?: number | null;
  start_date?: string | null;
  expected_completion?: string | null;
  actual_completion?: string | null;
  progress_percentage?: number | null;
  project_status?: string;
  client_id: string;
  image_file?: File | null;
}

export interface UpdateMlaLadProjectData {
  project_name?: string | null;
  project_type?: string | null;
  description?: string | null;
  district_id?: string | null;
  assembly_id?: string | null;
  block_id?: string | null;
  panchayat_ward_id?: string | null;
  polling_booth_id?: string | null;
  village?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  location_address?: string | null;
  budget?: number | null;
  allocated_amount?: number | null;
  start_date?: string | null;
  expected_completion?: string | null;
  actual_completion?: string | null;
  progress_percentage?: number | null;
  project_status?: string | null;
  client_id: string;
  image_files?: File[] | null; // For PUT multiple images
}

export interface MlaLadFilters {
  // Pagination & sorting
  skip?: number;
  limit?: number;
  search?: string;
  sort_by?: string; // e.g., 'created_at', 'project_name', 'budget'
  order?: 'asc' | 'desc';
  // Filter fields
  project_status?: string;
  project_type?: string;
  district_id?: string;
  assembly_id?: string;
  block_id?: string;
  panchayat_ward_id?: string;
  polling_booth_id?: string;
  village?: string;
  from_budget?: number;
  to_budget?: number;
  from_date?: string;
  to_date?: string;
  min_progress?: number;
  max_progress?: number;
}

// Hierarchy Tree types
export interface HierarchyNode {
  id: string;
  name: string;
  states?: HierarchyNode[];
  pc_districts?: HierarchyNode[];
  assemblies?: HierarchyNode[];
  blocks?: HierarchyNode[];
  panchayat_wards?: HierarchyNode[];
  polling_booths?: HierarchyNode[];
}

export interface HierarchyTreeResponse {
  total_countries: number;
  countries: HierarchyNode[];
}

// Response wrapper for projects
export interface ProjectsResponse {
  success: boolean;
  data: MlaLadProject[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const mlaladAPI = {
  // Dashboard summary
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const response = await platformUsersClient.get<{ success: boolean; data: DashboardSummary }>(
      '/api/mlalad/dashboard/summary'
    );
    return response.data.data;
  },

  // Get projects with filters (uses /filter endpoint for full filter support)
  getProjects: async (filters: MlaLadFilters = {}): Promise<ProjectsResponse> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    const query = params.toString();
    const url = query ? `/api/mlalad/projects/filter?${query}` : '/api/mlalad/projects/filter';
    const response = await platformUsersClient.get<ProjectsResponse>(url);
    return response.data;
  },

  // Get a single project by ID
  getProject: async (id: string): Promise<MlaLadProject> => {
    const response = await platformUsersClient.get<{ success: boolean; data: MlaLadProject }>(
      `/api/mlalad/projects/${id}`
    );
    return response.data.data;
  },

  // ----------------------------------------------------------------------
  // Create a new project (multipart/form-data)
  //
  // FIX: This previously accepted a plain `CreateMlaLadProjectData` object
  // and tried to rebuild a FormData via `Object.entries(data)`. But the
  // caller (page.tsx) already builds a complete FormData object (fields +
  // the image file). `Object.entries()` on a FormData instance returns an
  // empty array (FormData is not a plain object), so the rebuilt FormData
  // was always EMPTY and the create request silently sent no data.
  // We now accept the FormData directly and pass it straight through.
  // ----------------------------------------------------------------------
  createProject: async (formData: FormData): Promise<MlaLadProject> => {
    const response = await platformUsersClient.post<{ success: boolean; data: MlaLadProject }>(
      '/api/mlalad/projects',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
  },

  // Update a project (multipart/form-data) — same fix as createProject above.
  updateProject: async (id: string, formData: FormData): Promise<MlaLadProject> => {
    const response = await platformUsersClient.put<{ success: boolean; data: MlaLadProject }>(
      `/api/mlalad/projects/${id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
  },

  // Delete a project
  deleteProject: async (id: string): Promise<void> => {
    await platformUsersClient.delete(`/api/mlalad/projects/${id}`);
  },

  // Get hierarchy tree (for dropdowns)
  getHierarchyTree: async (): Promise<HierarchyTreeResponse> => {
    const response = await platformUsersClient.get<HierarchyTreeResponse>(
      '/api/v1/hierarchy/master/tree?is_active=true'
    );
    return response.data;
  },

  // ------------------------------------------------------------
  // NEW: Get the latest project code for a given year
  // This returns the maximum project_code for the specified year
  // so we can generate the next sequential code client-side.
  // If no projects exist for that year, it returns a zero code.
  // ------------------------------------------------------------
  getLatestProjectCode: async (year: number): Promise<{ code: string }> => {
    try {
      // Try to get the latest project for the given year
      const response = await platformUsersClient.get<{ success: boolean; data: MlaLadProject[] }>(
        `/api/mlalad/projects/filter?sort_by=created_at&order=desc&limit=100`
      );
      
      const projects = response.data.data || [];
      
      // Filter projects by year and find the maximum code
      const yearStr = year.toString();
      let maxNumber = 0;
      
      for (const project of projects) {
        if (project.project_code && project.project_code.includes(yearStr)) {
          const parts = project.project_code.split('-');
          if (parts.length === 3) {
            const num = parseInt(parts[2], 10);
            if (!isNaN(num) && num > maxNumber) {
              maxNumber = num;
            }
          }
        }
      }
      
      const code = `MLA-${year}-${String(maxNumber).padStart(3, '0')}`;
      return { code };
    } catch (error) {
      console.error('Error fetching latest project code:', error);
      // Fallback: return zero code
      const code = `MLA-${year}-${String(0).padStart(3, '0')}`;
      return { code };
    }
  },
};

// ============================================
// EXPORT ALL APIS
// ============================================

export default {
  authAPI,
  hierarchyAPI,
  platformAdminAPI,
  platformUsersAPI,
  clientsAPI,
  clientAdminsAPI,
  servicesAPI,
  mlaladAPI,   // updated
  platformUsersClient,
  apiClient,
};