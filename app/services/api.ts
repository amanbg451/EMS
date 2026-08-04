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
// CLIENT USERS API
// ============================================

export const clientUsersAPI = {
  // Get all client users (with pagination)
  getAll: async (clientId: string, skip: number = 0, limit: number = 10) => {
    const response = await platformUsersClient.get(
      `/client-users?client_id=${clientId}&skip=${skip}&limit=${limit}`
    );
    return response.data;
  },

  // Get total count of client users
  getCount: async (clientId: string) => {
    const response = await platformUsersClient.get(
      `/client-users/count?client_id=${clientId}`
    );
    return response.data;
  },

  // Get single client user by ID
  getById: async (id: string) => {
    const response = await platformUsersClient.get(`/client-users/${id}`);
    return response.data;
  },

  // Create new client user
  create: async (data: {
    client_id: string;
    full_name: string;
    email: string;
    phone?: string;
    password: string;
    designation?: string;
    permissions?: Array<{
      service_id: string;
      can_create?: boolean;
      can_read?: boolean;
      can_update?: boolean;
      can_delete?: boolean;
    }>;
  }) => {
    const response = await platformUsersClient.post('/client-users', data);
    return response.data;
  },

  // Update client user (PUT)
  update: async (id: string, data: {
    full_name?: string;
    email?: string;
    phone?: string;
    designation?: string;
    permissions?: Array<{
      service_id: string;
      can_create?: boolean;
      can_read?: boolean;
      can_update?: boolean;
      can_delete?: boolean;
    }>;
  }) => {
    const response = await platformUsersClient.put(`/client-users/${id}`, data);
    return response.data;
  },

  // Deactivate client user (soft delete)
  deactivate: async (id: string) => {
    const response = await platformUsersClient.delete(`/client-users/${id}`);
    return response.data;
  },

  // Restore client user
  restore: async (id: string) => {
    const response = await platformUsersClient.patch(`/client-users/${id}/restore`);
    return response.data;
  },

  // Get user permissions
  getPermissions: async (id: string) => {
    const response = await platformUsersClient.get(`/client-users/${id}/permissions`);
    return response.data;
  },
};

// ============================================
// VOTER API
// ============================================

export const voterAPI = {
  // Search voters with filters
  search: async (params: {
    search?: string;
    voter_id?: string;
    name_english?: string;
    ac_no?: string;
    booth_no?: string;
    gender?: string;
    age_min?: number;
    age_max?: number;
    voter_status?: string;
    vote_status?: string;
    caste?: string;
    client_id?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
    skip?: number;
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });
    const response = await platformUsersClient.get(
      `/api/voters/search?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get client voters
  getClientVoters: async (clientId: string) => {
    const response = await platformUsersClient.get(`/api/voters/client/${clientId}`);
    return response.data;
  },

  // Get client voter statistics
  getStats: async (clientId: string) => {
    const response = await platformUsersClient.get(`/api/voters/client/${clientId}/stats`);
    return response.data;
  },

  // Import Excel
  importExcel: async (clientId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await platformUsersClient.post(
      `/api/voters/import/excel/${clientId}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // Assign voters to client
  assignVoters: async (clientId: string, voterIds: string[]) => {
    const response = await platformUsersClient.post(
      `/api/voters/client/${clientId}/assign`,
      { voter_ids: voterIds }
    );
    return response.data;
  },

  // Delete voter from client
  deleteVoter: async (clientId: string, voterId: string) => {
    const response = await platformUsersClient.delete(
      `/api/voters/client/${clientId}/voter/${voterId}`
    );
    return response.data;
  },

  // Bulk delete voters from client
  bulkDelete: async (clientId: string, voterIds: string[]) => {
    const response = await platformUsersClient.delete(
      `/api/voters/client/${clientId}/voters/bulk`,
      { data: { voter_ids: voterIds } }
    );
    return response.data;
  },
};

// ============================================
// BOOTH PRESIDENT API
// ============================================

export const boothPresidentAPI = {
  // Get all booth presidents
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-presidents/?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get booth president by ID
  getById: async (recordId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-presidents/${recordId}`
    );
    return response.data;
  },

  // Get booth presidents by booth
  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-presidents/booth/${boothId}?is_active=${isActive}`
    );
    return response.data;
  },

  // Create booth president
  create: async (data: any) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/booth-presidents/',
      data
    );
    return response.data;
  },

  // Update booth president
  update: async (recordId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/booth-presidents/${recordId}`,
      data
    );
    return response.data;
  },

  // Delete booth president (soft delete)
  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/booth-presidents/${recordId}?soft_delete=${softDelete}`
    );
    return response.data;
  },

  // Link voter to booth president
  linkVoter: async (recordId: string, voterId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/booth-presidents/${recordId}/link-voter/${voterId}`
    );
    return response.data;
  },
};

// ============================================
// BOOTH COMMITTEE API
// ============================================

export const boothCommitteeAPI = {
  // Get all booth committees
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-committees/?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get booth committee by ID
  getById: async (recordId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-committees/${recordId}`
    );
    return response.data;
  },

  // Get booth committees by booth
  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-committees/booth/${boothId}?is_active=${isActive}`
    );
    return response.data;
  },

  // Create booth committee
  create: async (data: any) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/booth-committees/',
      data
    );
    return response.data;
  },

  // Update booth committee
  update: async (recordId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/booth-committees/${recordId}`,
      data
    );
    return response.data;
  },

  // Delete booth committee (soft delete)
  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/booth-committees/${recordId}?soft_delete=${softDelete}`
    );
    return response.data;
  },

  // Link voter to booth committee
  linkVoter: async (recordId: string, voterId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/booth-committees/${recordId}/link-voter/${voterId}`
    );
    return response.data;
  },
};

// ============================================
// BOOTH AGENT API
// ============================================

export const boothAgentAPI = {
  // Get all booth agents
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-agents/?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get booth agent by ID
  getById: async (recordId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-agents/${recordId}`
    );
    return response.data;
  },

  // Get booth agents by booth
  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-agents/booth/${boothId}?is_active=${isActive}`
    );
    return response.data;
  },

  // Create booth agent
  create: async (data: any) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/booth-agents/',
      data
    );
    return response.data;
  },

  // Update booth agent
  update: async (recordId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/booth-agents/${recordId}`,
      data
    );
    return response.data;
  },

  // Delete booth agent (soft delete)
  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/booth-agents/${recordId}?soft_delete=${softDelete}`
    );
    return response.data;
  },

  // Link voter to booth agent
  linkVoter: async (recordId: string, voterId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/booth-agents/${recordId}/link-voter/${voterId}`
    );
    return response.data;
  },
};

// ============================================
// BOOTH VOLUNTEER API
// ============================================

export const boothVolunteerAPI = {
  // Get all booth volunteers
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-volunteers/?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get booth volunteer by ID
  getById: async (recordId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-volunteers/${recordId}`
    );
    return response.data;
  },

  // Get booth volunteers by booth
  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-volunteers/booth/${boothId}?is_active=${isActive}`
    );
    return response.data;
  },

  // Create booth volunteer
  create: async (data: any) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/booth-volunteers/',
      data
    );
    return response.data;
  },

  // Update booth volunteer
  update: async (recordId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/booth-volunteers/${recordId}`,
      data
    );
    return response.data;
  },

  // Delete booth volunteer (soft delete)
  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/booth-volunteers/${recordId}?soft_delete=${softDelete}`
    );
    return response.data;
  },

  // Link voter to booth volunteer
  linkVoter: async (recordId: string, voterId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/booth-volunteers/${recordId}/link-voter/${voterId}`
    );
    return response.data;
  },
};

// ============================================
// BOOTH CAPTAIN API
// ============================================

export const boothCaptainAPI = {
  // Get all booth captains
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-captains/?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get booth captain by ID
  getById: async (recordId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-captains/${recordId}`
    );
    return response.data;
  },

  // Get booth captains by booth
  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/booth-captains/booth/${boothId}?is_active=${isActive}`
    );
    return response.data;
  },

  // Create booth captain
  create: async (data: any) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/booth-captains/',
      data
    );
    return response.data;
  },

  // Update booth captain
  update: async (recordId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/booth-captains/${recordId}`,
      data
    );
    return response.data;
  },

  // Delete booth captain (soft delete)
  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/booth-captains/${recordId}?soft_delete=${softDelete}`
    );
    return response.data;
  },

  // Link voter to booth captain
  linkVoter: async (recordId: string, voterId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/booth-captains/${recordId}/link-voter/${voterId}`
    );
    return response.data;
  },
};

// ============================================
// PAGE PRAMUKH API
// ============================================

export const pagePramukhAPI = {
  // Get all page pramukhs
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/page-pramukhs/?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get page pramukh by ID
  getById: async (recordId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/page-pramukhs/${recordId}`
    );
    return response.data;
  },

  // Get page pramukhs by booth
  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/page-pramukhs/booth/${boothId}?is_active=${isActive}`
    );
    return response.data;
  },

  // Create page pramukh
  create: async (data: any) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/page-pramukhs/',
      data
    );
    return response.data;
  },

  // Update page pramukh
  update: async (recordId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/page-pramukhs/${recordId}`,
      data
    );
    return response.data;
  },

  // Delete page pramukh (soft delete)
  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/page-pramukhs/${recordId}?soft_delete=${softDelete}`
    );
    return response.data;
  },

  // Link voter to page pramukh
  linkVoter: async (recordId: string, voterId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/page-pramukhs/${recordId}/link-voter/${voterId}`
    );
    return response.data;
  },
};

// ============================================
// POLLING AGENT API
// ============================================

export const pollingAgentAPI = {
  // Get all polling agents
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/polling-agents/?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get polling agent by ID
  getById: async (recordId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/polling-agents/${recordId}`
    );
    return response.data;
  },

  // Get polling agents by booth
  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/polling-agents/booth/${boothId}?is_active=${isActive}`
    );
    return response.data;
  },

  // Create polling agent
  create: async (data: any) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/polling-agents/',
      data
    );
    return response.data;
  },

  // Update polling agent
  update: async (recordId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/polling-agents/${recordId}`,
      data
    );
    return response.data;
  },

  // Delete polling agent (soft delete)
  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/polling-agents/${recordId}?soft_delete=${softDelete}`
    );
    return response.data;
  },

  // Link voter to polling agent
  linkVoter: async (recordId: string, voterId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/polling-agents/${recordId}/link-voter/${voterId}`
    );
    return response.data;
  },
}; 

// ============================================
// COUNTING AGENT API
// ============================================

export const countingAgentAPI = {
  // Get all counting agents
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/counting-agents/?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get counting agent by ID
  getById: async (recordId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/counting-agents/${recordId}`
    );
    return response.data;
  },

  // Get counting agents by booth
  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/counting-agents/booth/${boothId}?is_active=${isActive}`
    );
    return response.data;
  },

  // Create counting agent
  create: async (data: any) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/counting-agents/',
      data
    );
    return response.data;
  },

  // Update counting agent
  update: async (recordId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/counting-agents/${recordId}`,
      data
    );
    return response.data;
  },

  // Delete counting agent (soft delete)
  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/counting-agents/${recordId}?soft_delete=${softDelete}`
    );
    return response.data;
  },

  // Link voter to counting agent
  linkVoter: async (recordId: string, voterId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/counting-agents/${recordId}/link-voter/${voterId}`
    );
    return response.data;
  },
};

// ============================================
// BOOTH DASHBOARD API
// ============================================

export const boothDashboardAPI = {
  // Get booth dashboard
  getDashboard: async (clientId: string, boothId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}`
    );
    return response.data;
  },

  // Update booth dashboard
  updateDashboard: async (clientId: string, boothId: string, data: any) => {
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}`,
      data
    );
    return response.data;
  },

  // Get all client dashboards
  getAllClientDashboards: async (clientId: string, skip: number = 0, limit: number = 100) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/dashboards/client/${clientId}?skip=${skip}&limit=${limit}`
    );
    return response.data;
  },

  // Get dashboard stats
  getStats: async (clientId: string, boothId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}/stats`
    );
    return response.data;
  },

  // Get dashboard with voters
  getWithVoters: async (clientId: string, boothId: string, skip: number = 0, limit: number = 100) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}/voters?skip=${skip}&limit=${limit}`
    );
    return response.data;
  },

  // Refresh dashboard
  refreshDashboard: async (clientId: string, boothId: string) => {
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}/refresh`
    );
    return response.data;
  },

  // Get client dashboard summary
  getSummary: async (clientId: string) => {
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/dashboards/client/${clientId}/summary`
    );
    return response.data;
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
  clientUsersAPI,
  voterAPI,
  boothPresidentAPI,
  boothCommitteeAPI,
  boothAgentAPI,
  boothVolunteerAPI,
  boothCaptainAPI,
  pagePramukhAPI,
  pollingAgentAPI,
  countingAgentAPI,
  boothDashboardAPI,
  platformUsersClient,
  apiClient,
};