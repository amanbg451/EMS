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
  platformUsersClient,
  apiClient,
};