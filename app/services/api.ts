import axios from "axios";

// ============================================
// BASE URLS
// ============================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://jansetu.leadtech.in";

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
  getAll: async (skip: number = 0, limit: number = 100) => {
    const response = await apiClient.get(`/platform-admins/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/platform-admins/${id}`);
    return response.data;
  },

  create: async (data: { full_name: string; email: string; phone: string; password: string; profile_image?: string }) => {
    const response = await apiClient.post('/platform-admins/', data);
    return response.data;
  },

  update: async (id: string, data: { full_name?: string; email?: string; phone?: string; profile_image?: string }) => {
    const response = await apiClient.patch(`/platform-admins/${id}`, data);
    return response.data;
  },

  softDelete: async (id: string) => {
    const response = await apiClient.delete(`/platform-admins/${id}`);
    return response.data;
  },

  permanentDelete: async (id: string) => {
    const response = await apiClient.delete(`/platform-admins/${id}/permanent`);
    return response.data;
  },

  activate: async (id: string) => {
    const response = await apiClient.patch(`/platform-admins/${id}/activate`);
    return response.data;
  },

  deactivate: async (id: string) => {
    const response = await apiClient.patch(`/platform-admins/${id}/deactivate`);
    return response.data;
  },
};

// ============================================
// PLATFORM USERS API
// ============================================

export const platformUsersAPI = {
  getAll: async (skip: number = 0, limit: number = 10) => {
    const response = await platformUsersClient.get(`/platform-users/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  getCount: async () => {
    const response = await platformUsersClient.get('/platform-users/count');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await platformUsersClient.get(`/platform-users/${id}`);
    return response.data;
  },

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

  delete: async (id: string) => {
    const response = await platformUsersClient.delete(`/platform-users/${id}`);
    return response.data;
  },

  restore: async (id: string) => {
    const response = await platformUsersClient.patch(`/platform-users/${id}/restore`);
    return response.data;
  },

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
  getAll: async (skip: number = 0, limit: number = 10) => {
    const response = await platformUsersClient.get(`/clients/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await platformUsersClient.get(`/clients/${id}`);
    return response.data;
  },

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

  delete: async (id: string) => {
    const response = await platformUsersClient.delete(`/clients/${id}`);
    return response.data;
  },

  restore: async (id: string) => {
    const response = await platformUsersClient.patch(`/clients/${id}/restore`);
    return response.data;
  },

  getMinistries: async (id: string) => {
    const response = await platformUsersClient.get(`/clients/${id}/ministries`);
    return response.data;
  },
};

// ============================================
// CLIENT ADMINS API
// ============================================

export const clientAdminsAPI = {
  getAll: async (skip: number = 0, limit: number = 10) => {
    const response = await platformUsersClient.get(`/client-admins/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  getCount: async () => {
    const response = await platformUsersClient.get('/client-admins/count');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await platformUsersClient.get(`/client-admins/${id}`);
    return response.data;
  },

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

  delete: async (id: string) => {
    const response = await platformUsersClient.delete(`/client-admins/${id}`);
    return response.data;
  },

  restore: async (id: string) => {
    const response = await platformUsersClient.patch(`/client-admins/${id}/restore`);
    return response.data;
  },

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
// CLIENT USERS API
// ============================================

export interface ClientUser {
  id: string;
  client_id: string;
  full_name: string;
  email: string;
  phone: string;
  designation: string;
  is_active: boolean;
  permissions: string[];
}

export interface ClientUsersListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: ClientUser[];
}

export const clientUsersAPI = {
  getAll: async (params?: {
    client_id?: string;
    skip?: number;
    limit?: number;
    is_active?: boolean;
    search?: string;
  }): Promise<ClientUsersListResponse> => {
    const response = await platformUsersClient.get('/client-users/', {
      params: {
        client_id: params?.client_id,
        skip: params?.skip || 0,
        limit: Math.min(params?.limit || 10, 100),
        is_active: params?.is_active,
        search: params?.search,
      }
    });
    return response.data;
  },

  getById: async (id: string): Promise<ClientUser> => {
    const response = await platformUsersClient.get(`/client-users/${id}`);
    return response.data;
  },

  create: async (data: {
    client_id: string;
    full_name: string;
    email: string;
    phone?: string;
    employee_id?: string;
    profile_image?: string;
    password: string;
  }): Promise<ClientUser> => {
    const response = await platformUsersClient.post('/client-users/', data);
    return response.data;
  },

  update: async (id: string, data: {
    full_name?: string;
    email?: string;
    phone?: string;
    employee_id?: string;
    profile_image?: string;
  }): Promise<ClientUser> => {
    const response = await platformUsersClient.put(`/client-users/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await platformUsersClient.delete(`/client-users/${id}`);
  },

  restore: async (id: string): Promise<ClientUser> => {
    const response = await platformUsersClient.patch(`/client-users/${id}/restore`);
    return response.data;
  },

  changePassword: async (id: string, data: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }): Promise<void> => {
    await platformUsersClient.patch(`/client-users/${id}/change-password`, data);
  },
};

// ============================================
// SERVICES API
// ============================================

export const servicesAPI = {
  getAll: async () => {
    const response = await platformUsersClient.get('/services');
    return response.data;
  },

  getClientServices: async (clientId: string) => {
    const response = await platformUsersClient.get(`/clients/${clientId}/services`);
    return response.data;
  },

  assignServices: async (clientId: string, services: string[]) => {
    const response = await platformUsersClient.post(
      `/clients/${clientId}/services`,
      { services }
    );
    return response.data;
  },

  updateServices: async (clientId: string, services: string[]) => {
    const response = await platformUsersClient.put(
      `/clients/${clientId}/services`,
      { services }
    );
    return response.data;
  },

  removeAllServices: async (clientId: string) => {
    const response = await platformUsersClient.delete(`/clients/${clientId}/services`);
    return response.data;
  },

  removeService: async (clientId: string, serviceId: string) => {
    const response = await platformUsersClient.delete(
      `/clients/${clientId}/services/${serviceId}`
    );
    return response.data;
  },
};

// ============================================
// CLIENT ROLE API - UPDATED
// ============================================

export interface ClientRoleResponse {
  client_id: string;
  client_name: string;
  client_code: string;
  is_mp: boolean;
  is_mla: boolean;
  is_minister: boolean;
  is_party_president: boolean;
  constituency?: string;
  party?: string;
  state?: string;
  district?: string;
  role: 'MLA' | 'MP' | 'MLA_MINISTER' | 'MP_MINISTER' | 'PRESIDENT' | 'OTHER';
  tabs: string[];
  hierarchy_levels: string[];
  available_project_types?: string[];
  default_project_type?: string;
}

export const clientRoleAPI = {
  getMyRole: async (): Promise<ClientRoleResponse> => {
    const response = await apiClient.get('/api/client-role/me');
    return response.data;
  },

  getClientRole: async (clientId: string): Promise<ClientRoleResponse> => {
    const response = await apiClient.get(`/api/client-role/${clientId}`);
    return response.data;
  },
};

// ============================================
// DEVELOPMENT PROJECTS API
// ============================================

export interface DevelopmentProject {
  id?: string;
  project_code: string;
  project_name: string;
  project_type: string; // Role-based: Assembly Project, State Project, etc.
  project_category?: string; // Category: Infrastructure, Water Supply, Health, etc. ✅ ADDED
  description?: string;
  district_id: string;
  assembly_id: string;
  block_id: string;
  panchayat_ward_id?: string;
  polling_booth_id?: string;
  village?: string;
  latitude?: number;
  longitude?: number;
  location_address?: string;
  budget: number;
  allocated_amount?: number;
  start_date?: string;
  expected_completion?: string;
  actual_completion?: string;
  progress_percentage?: number;
  project_status?: 'Planning' | 'In Progress' | 'Completed' | 'Delayed' | 'On Hold' | 'Cancelled';
  fund_source?: string;
  client_id?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectStats {
  total_projects: number;
  completed: number;
  in_progress: number;
  delayed: number;
  planning: number;
  on_hold: number;
  cancelled: number;
  average_progress: number;
  total_budget: number;
  total_allocated: number;
  by_district: Record<string, number>;
  by_status: Record<string, number>;
  by_type: Record<string, number>;
  by_category?: Record<string, number>; // ✅ ADDED
}

export interface ProjectListResponse {
  total: number;
  skip: number;
  limit: number;
  projects: DevelopmentProject[];
}

export interface FlatHierarchyItem {
  id: string;
  name: string;
}

export interface FlatHierarchyResponse {
  countries: FlatHierarchyItem[];
  states: FlatHierarchyItem[];
  pc_districts: FlatHierarchyItem[];
  assemblies: FlatHierarchyItem[];
  blocks: FlatHierarchyItem[];
  panchayat_wards: FlatHierarchyItem[];
  polling_booths: FlatHierarchyItem[];
}

// ============================================
// SITE VISIT / CHECKPOINT related payload types
// ============================================

export interface VisitTeamMemberPayload {
  user_id?: string;
  visitor_name?: string;
  visitor_email?: string;
  visitor_phone?: string;
  visitor_designation?: string;
  visitor_department?: string;
  visitor_organization?: string;
  role?: string;
  is_lead?: boolean;
}

export interface CreateVisitWithCheckpointsPayload {
  visit_title: string;
  visit_date: string;
  visit_type?: string;
  description?: string;
  visit_status?: string;
  findings?: string;
  recommendations?: string;
  team_members?: VisitTeamMemberPayload[];
}

export interface CheckpointStatusUpdatePayload {
  checkpoint_status: string;
  remarks?: string;
}

// ============================================
// DEVELOPMENT PROJECTS API IMPLEMENTATION
// ============================================

export const developmentProjectsAPI = {
  getStats: async (): Promise<ProjectStats> => {
    try {
      const response = await apiClient.get('/api/development/projects?view=stats');
      return response.data;
    } catch (error) {
      console.warn('Stats endpoint not available, using default stats');
      return {
        total_projects: 0,
        completed: 0,
        in_progress: 0,
        delayed: 0,
        planning: 0,
        on_hold: 0,
        cancelled: 0,
        average_progress: 0,
        total_budget: 0,
        total_allocated: 0,
        by_district: {},
        by_status: {},
        by_type: {},
        by_category: {},
      };
    }
  },

  getProjects: async (params?: {
    search?: string;
    district_id?: string;
    assembly_id?: string;
    block_id?: string;
    panchayat_ward_id?: string;
    polling_booth_id?: string;
    village?: string;
    status?: string;
    project_type?: string;
    project_category?: string; // ✅ ADDED
    fund_source?: string;
    state_id?: string;
    country_id?: string;
    skip?: number;
    limit?: number;
  }): Promise<ProjectListResponse> => {
    const response = await apiClient.get('/api/development/projects', { params });
    return response.data;
  },

  getProject: async (projectId: string): Promise<DevelopmentProject> => {
    const response = await apiClient.get(`/api/development/projects/${projectId}`);
    return response.data;
  },

  createProject: async (data: {
    project_code: string;
    project_name: string;
    project_type: string;
    project_category?: string; // ✅ ADDED
    description?: string;
    district_id: string;
    assembly_id: string;
    block_id: string;
    panchayat_ward_id?: string;
    polling_booth_id?: string;
    village?: string;
    latitude?: number;
    longitude?: number;
    location_address?: string;
    budget: number;
    allocated_amount?: number;
    start_date?: string;
    expected_completion?: string;
    actual_completion?: string;
    progress_percentage?: number;
    project_status?: 'Planning' | 'In Progress' | 'Completed' | 'Delayed' | 'On Hold' | 'Cancelled';
    fund_source?: string;
    client_id?: string;
    created_by?: string;
  }): Promise<DevelopmentProject> => {
    const response = await apiClient.post('/api/development/projects', data);
    return response.data;
  },

  createProjectWithImages: async (formData: FormData): Promise<DevelopmentProject> => {
    const response = await apiClient.post('/api/development/projects', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateProject: async (projectId: string, data: Partial<DevelopmentProject>): Promise<DevelopmentProject> => {
    const response = await apiClient.put(`/api/development/projects/${projectId}`, data);
    return response.data;
  },

  patchProjectWithImages: async (projectId: string, formData: FormData): Promise<DevelopmentProject> => {
    const response = await apiClient.patch(`/api/development/projects/${projectId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteProject: async (projectId: string): Promise<void> => {
    await apiClient.delete(`/api/development/projects/${projectId}`);
  },

  updateProgress: async (projectId: string, progress: number, status?: string): Promise<DevelopmentProject> => {
    const response = await apiClient.post(`/api/development/projects/${projectId}/progress`, {
      progress_percentage: progress,
      project_status: status,
    });
    return response.data;
  },

  getImages: async (projectId: string): Promise<any[]> => {
    const response = await apiClient.get(`/api/development/projects/${projectId}/images`);
    return response.data;
  },

  addImage: async (projectId: string, formData: FormData): Promise<any> => {
    const response = await apiClient.post(`/api/development/projects/${projectId}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  removeImage: async (projectId: string, imageId: string): Promise<void> => {
    await apiClient.delete(`/api/development/projects/${projectId}/images/${imageId}`);
  },

  createVisit: async (projectId: string, data: any): Promise<any> => {
    const response = await apiClient.post(`/api/development/projects/${projectId}/visits`, data);
    return response.data;
  },

  createVisitWithCheckpoints: async (
    projectId: string,
    data: CreateVisitWithCheckpointsPayload
  ): Promise<any> => {
    const response = await apiClient.post(
      `/api/development/projects/${projectId}/visits-with-checkpoints`,
      data
    );
    return response.data;
  },

  getVisits: async (params?: {
    project_id?: string;
    status?: string;
    skip?: number;
    limit?: number;
  }): Promise<any[]> => {
    const response = await apiClient.get('/api/development/visits', { params });
    
    if (response.data) {
      if (response.data.visits && Array.isArray(response.data.visits)) {
        return response.data.visits;
      }
      if (response.data.id) {
        return [response.data];
      }
      if (Array.isArray(response.data)) {
        return response.data;
      }
      if (response.data.data && Array.isArray(response.data.data)) {
        return response.data.data;
      }
    }
    return [];
  },

  getVisit: async (visitId: string): Promise<any> => {
    const response = await apiClient.get('/api/development/visits', { 
      params: { visit_id: visitId } 
    });
    
    if (response.data) {
      if (response.data.visits && Array.isArray(response.data.visits) && response.data.visits.length > 0) {
        return response.data.visits[0];
      }
      if (response.data.id) {
        return response.data;
      }
    }
    return null;
  },

  getVisitDetails: async (visitId: string): Promise<any> => {
    const response = await apiClient.get(`/api/development/visits/${visitId}/details`);
    return response.data;
  },

  updateVisit: async (visitId: string, data: any): Promise<any> => {
    const response = await apiClient.put(`/api/development/visits/${visitId}`, data);
    return response.data;
  },

  completeVisit: async (visitId: string, payload?: { findings?: string; recommendations?: string }): Promise<any> => {
    const response = await apiClient.post(`/api/development/visits/${visitId}/complete`, payload || {});
    return response.data;
  },

  addTeamMembers: async (visitId: string, data: {
    internal_members?: string[];
    external_members?: Array<{
      visitor_name: string;
      visitor_email?: string;
      visitor_phone?: string;
      visitor_designation?: string;
      visitor_department?: string;
      visitor_organization?: string;
      role?: string;
      is_lead?: boolean;
    }>;
  }): Promise<any[]> => {
    const response = await apiClient.post(`/api/development/visits/${visitId}/team-members`, data);
    return response.data;
  },

  getTeamMembers: async (visitId: string): Promise<any[]> => {
    const response = await apiClient.get(`/api/development/visits/${visitId}/team-members`);
    return response.data;
  },

  removeTeamMember: async (visitId: string, memberId: string): Promise<void> => {
    await apiClient.delete(`/api/development/visits/${visitId}/team-members/${memberId}`);
  },

  addCheckpoint: async (visitId: string, data: any): Promise<any> => {
    const response = await apiClient.post(`/api/development/visits/${visitId}/checkpoints`, data);
    return response.data;
  },

  getCheckpoints: async (visitId: string): Promise<any[]> => {
    const response = await apiClient.get(`/api/development/visits/${visitId}/checkpoints`);
    return response.data;
  },

  updateCheckpoint: async (checkpointId: string, data: any): Promise<any> => {
    const response = await apiClient.put(`/api/development/visits/${checkpointId}/checkpoints`, data);
    return response.data;
  },

  updateCheckpointStatus: async (
    checkpointId: string,
    status: string,
    remarks?: string
  ): Promise<any> => {
    const response = await apiClient.patch(
      `/api/development/checkpoints/${checkpointId}/status`,
      null,
      {
        params: {
          status: status,
          remarks: remarks || "",
        }
      }
    );
    return response.data;
  },

  getUpdates: async (projectId: string): Promise<any[]> => {
    const response = await apiClient.get(`/api/development/projects/${projectId}/updates`);
    return response.data;
  },
};

// ============================================
// FLAT HIERARCHY API
// ============================================

export const flatHierarchyAPI = {
  getFlatHierarchy: async (isActive: boolean = true): Promise<FlatHierarchyResponse> => {
    const response = await apiClient.get('/api/v1/hierarchy/master/flat', {
      params: { is_active: isActive }
    });
    return response.data;
  },
};

// ============================================
// EXPORT ALL APIS
// ============================================

export default {
  authAPI,
  hierarchyAPI,
  flatHierarchyAPI,
  platformAdminAPI,
  platformUsersAPI,
  clientsAPI,
  clientAdminsAPI,
  clientUsersAPI,
  servicesAPI,
  clientRoleAPI,
  developmentProjectsAPI,
  platformUsersClient,
  apiClient,
};