// app/services/api.ts - COMPLETE FIXED VERSION

import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://jansetu.leadtech.in";
const PLATFORM_USERS_BASE_URL = "https://jansetu.leadtech.in";

const retryRequest = async (
  fn: () => Promise<any>,
  retries: number = 3,
  delay: number = 1000,
): Promise<any> => {
  try {
    return await fn();
  } catch (error: any) {
    if (
      error.response?.status === 401 ||
      error.response?.status === 403 ||
      error.response?.status === 404 ||
      error.response?.status === 400
    ) {
      throw error;
    }

    if (retries > 0) {
      console.log(`🔄 Retrying... (${retries} attempts left)`);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return retryRequest(fn, retries - 1, delay * 1.5);
    }
    throw error;
  }
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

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
  },
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      console.error("🔴 Network Error: Server is not reachable.");
      error.userMessage =
        "Cannot connect to server. Please check your network.";
      return Promise.reject(error);
    }

    if (error.code === "ECONNABORTED") {
      console.error("⏱️ Request Timeout.");
      error.userMessage = "Request timed out. Please try again.";
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      console.error("🔒 Unauthorized: Session expired.");
      error.userMessage = "Session expired. Please login again.";
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }

    if (error.response?.status >= 500) {
      console.error("⚠️ Server Error:", error.response.status);
      error.userMessage = "Server error. Please try again later.";
      return Promise.reject(error);
    }

    error.userMessage =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      "Something went wrong";
    return Promise.reject(error);
  },
);

export const platformUsersClient = axios.create({
  baseURL: PLATFORM_USERS_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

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
  },
);

platformUsersClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      console.error("🔴 Network Error: Server is not reachable.");
      error.userMessage =
        "Cannot connect to server. Please check your network.";
      return Promise.reject(error);
    }

    if (error.code === "ECONNABORTED") {
      console.error("⏱️ Request Timeout.");
      error.userMessage = "Request timed out. Please try again.";
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      console.error("🔒 Unauthorized: Session expired.");
      error.userMessage = "Session expired. Please login again.";
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }

    if (error.response?.status >= 500) {
      console.error("⚠️ Server Error:", error.response.status);
      error.userMessage = "Server error. Please try again later.";
      return Promise.reject(error);
    }

    error.userMessage =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      "Something went wrong";
    return Promise.reject(error);
  },
);

// ============================================================
// AUTH API
// ============================================================

export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await retryRequest(() =>
      apiClient.post("/api/auth/login", { email, password }),
    );
    
    const data = response.data;
    if (data.access_token) {
      localStorage.setItem("access_token", data.access_token);
      
      const userData = {
        ...data.user,
        user_type: data.user_type,
        client_id: data.client_id || null,
      };
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("user_type", data.user_type);
      
      console.log("✅ User data stored in localStorage:", userData);
      console.log("✅ User type:", data.user_type);
    }
    
    return data;
  },
};

// ============================================================
// HIERARCHY API
// ============================================================

const createHierarchyAPI = (basePath: string) => ({
  getAll: async () => {
    const response = await retryRequest(() => apiClient.get(basePath));
    return response.data;
  },

  getById: async (id: string) => {
    const response = await retryRequest(() =>
      apiClient.get(`${basePath}${id}/`),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() => apiClient.post(basePath, data));
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await retryRequest(() =>
      apiClient.put(`${basePath}${id}/`, data),
    );
    return response.data;
  },

  delete: async (id: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      apiClient.delete(`${basePath}${id}/?soft_delete=${softDelete}`),
    );
    return response.data;
  },

  getChildren: async (parentId: string, childEndpoint: string) => {
    const response = await retryRequest(() =>
      apiClient.get(`${basePath}${parentId}/${childEndpoint}`),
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

// ============================================================
// PLATFORM ADMIN API
// ============================================================

export const platformAdminAPI = {
  getAll: async (skip: number = 0, limit: number = 100) => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/platform-admins/?skip=${skip}&limit=${limit}`),
    );
    return response.data;
  },

  getById: async (id: string) => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/platform-admins/${id}`),
    );
    return response.data;
  },

  create: async (data: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
    profile_image?: string;
  }) => {
    const response = await retryRequest(() =>
      apiClient.post("/api/platform-admins/", data),
    );
    return response.data;
  },

  update: async (
    id: string,
    data: {
      full_name?: string;
      email?: string;
      phone?: string;
      profile_image?: string;
    },
  ) => {
    const response = await retryRequest(() =>
      apiClient.patch(`/api/platform-admins/${id}`, data),
    );
    return response.data;
  },

  softDelete: async (id: string) => {
    const response = await retryRequest(() =>
      apiClient.delete(`/api/platform-admins/${id}`),
    );
    return response.data;
  },

  permanentDelete: async (id: string) => {
    const response = await retryRequest(() =>
      apiClient.delete(`/api/platform-admins/${id}/permanent`),
    );
    return response.data;
  },

  activate: async (id: string) => {
    const response = await retryRequest(() =>
      apiClient.patch(`/api/platform-admins/${id}/activate`),
    );
    return response.data;
  },

  deactivate: async (id: string) => {
    const response = await retryRequest(() =>
      apiClient.patch(`/api/platform-admins/${id}/deactivate`),
    );
    return response.data;
  },
};

// ============================================================
// PLATFORM USERS API
// ============================================================

export const platformUsersAPI = {
  getAll: async (skip: number = 0, limit: number = 10) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/platform-users/?skip=${skip}&limit=${limit}`),
    );
    return response.data;
  },

  getCount: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/platform-users/count"),
    );
    return response.data;
  },

  getById: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/platform-users/${id}`),
    );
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
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/platform-users/", data),
    );
    return response.data;
  },

  update: async (
    id: string,
    data: {
      full_name?: string;
      email?: string;
      phone?: string;
      employee_id?: string;
      profile_image?: string;
    },
  ) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/platform-users/${id}`, data),
    );
    return response.data;
  },

  delete: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(`/api/platform-users/${id}`),
    );
    return response.data;
  },

  restore: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.patch(`/api/platform-users/${id}/restore`),
    );
    return response.data;
  },

  changePassword: async (
    id: string,
    data: {
      current_password: string;
      new_password: string;
      confirm_password: string;
    },
  ) => {
    const response = await retryRequest(() =>
      platformUsersClient.patch(`/api/platform-users/${id}/change-password`, data),
    );
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/platform-users/login", { email, password }),
    );
    return response.data;
  },

  getPermissions: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/platform-users/${id}/permissions`),
    );
    return response.data;
  },

  updatePermissions: async (id: string, permissions: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/platform-users/${id}/permissions`, permissions),
    );
    return response.data;
  },

  getMe: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/platform-users/me"),
    );
    return response.data;
  },
};

// ============================================================
// CLIENTS API
// ============================================================

const getClientId = (): string | null => {
  if (typeof window === "undefined") return null;
  const userStr = localStorage.getItem("user");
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

export const clientsAPI = {
  getAll: async (skip: number = 0, limit: number = 10) => {
    const userType =
      typeof window !== "undefined"
        ? localStorage.getItem("user_type")
        : null;

    if (userType === "CLIENT_ADMIN") {
      const clientId = getClientId();

      if (!clientId) {
        throw new Error(
          "CLIENT_ADMIN has no client_id in the authenticated user data.",
        );
      }

      const response = await retryRequest(() =>
        platformUsersClient.get(`/api/clients/${clientId}`),
      );

      const client = response.data?.data ?? response.data;

      return {
        total: 1,
        skip: 0,
        limit,
        has_more: false,
        items: client ? [client] : [],
      };
    }

    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/clients/?skip=${skip}&limit=${limit}`),
    );

    return response.data;
  },

  getById: async (id: string) => {
    const userType =
      typeof window !== "undefined"
        ? localStorage.getItem("user_type")
        : null;

    if (userType === "CLIENT_ADMIN") {
      const ownClientId = getClientId();

      if (!ownClientId) {
        throw new Error(
          "CLIENT_ADMIN has no client_id in the authenticated user data.",
        );
      }

      if (id !== ownClientId) {
        throw new Error("CLIENT_ADMIN can only access their own client.");
      }

      id = ownClientId;
    }

    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/clients/${id}`),
    );

    return response.data?.data ?? response.data;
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
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/clients/", data),
    );
    return response.data;
  },

  update: async (
    id: string,
    data: {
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
    },
  ) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/clients/${id}`, data),
    );
    return response.data;
  },

  delete: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(`/api/clients/${id}`),
    );
    return response.data;
  },

  restore: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.patch(`/api/clients/${id}/restore`),
    );
    return response.data;
  },

  getMinistries: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/clients/${id}/ministries`),
    );
    return response.data;
  },

  updateMinistries: async (id: string, ministries: string[]) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/clients/${id}/ministries`, { ministries }),
    );
    return response.data;
  },
};

// ============================================================
// CLIENT ADMINS API
// ============================================================

export const clientAdminsAPI = {
  getAll: async (skip: number = 0, limit: number = 10) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/client-admins/?skip=${skip}&limit=${limit}`),
    );
    return response.data;
  },

  getCount: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/client-admins/count"),
    );
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/client-admins/login", { email, password }),
    );
    return response.data;
  },

  getById: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/client-admins/${id}`),
    );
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
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/client-admins/", data),
    );
    return response.data;
  },

  update: async (
    id: string,
    data: {
      full_name?: string;
      email?: string;
      phone?: string;
      employee_id?: string;
      profile_image?: string;
    },
  ) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/client-admins/${id}`, data),
    );
    return response.data;
  },

  delete: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(`/api/client-admins/${id}`),
    );
    return response.data;
  },

  restore: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.patch(`/api/client-admins/${id}/restore`),
    );
    return response.data;
  },

  changePassword: async (
    id: string,
    data: {
      current_password: string;
      new_password: string;
      confirm_password: string;
    },
  ) => {
    const response = await retryRequest(() =>
      platformUsersClient.patch(`/api/client-admins/${id}/change-password`, data),
    );
    return response.data;
  },
};

// ============================================================
// CLIENT USERS API
// ============================================================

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
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/client-users/", {
        params: {
          client_id: params?.client_id,
          skip: params?.skip || 0,
          limit: Math.min(params?.limit || 10, 100),
          is_active: params?.is_active,
          search: params?.search,
        },
      }),
    );
    return response.data;
  },

  simpleCreate: async (data: any): Promise<ClientUser> => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/client-users/simple", data),
    );
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/client-users/login", { email, password }),
    );
    return response.data;
  },

  getCount: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/client-users/count"),
    );
    return response.data;
  },

  getAvailablePermissions: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/client-users/available-permissions"),
    );
    return response.data;
  },

  getById: async (id: string): Promise<ClientUser> => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/client-users/${id}`),
    );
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
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/client-users/", data),
    );
    return response.data;
  },

  update: async (
    id: string,
    data: {
      full_name?: string;
      email?: string;
      phone?: string;
      employee_id?: string;
      profile_image?: string;
    },
  ): Promise<ClientUser> => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/client-users/${id}`, data),
    );
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await retryRequest(() => platformUsersClient.delete(`/api/client-users/${id}`));
  },

  restore: async (id: string): Promise<ClientUser> => {
    const response = await retryRequest(() =>
      platformUsersClient.patch(`/api/client-users/${id}/restore`),
    );
    return response.data;
  },

  changePassword: async (
    id: string,
    data: {
      current_password: string;
      new_password: string;
      confirm_password: string;
    },
  ): Promise<void> => {
    await retryRequest(() =>
      platformUsersClient.post(`/api/client-users/${id}/change-password`, data),
    );
  },

  getPermissions: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/client-users/${id}/permissions`),
    );
    return response.data;
  },

  updatePermissions: async (id: string, permissions: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/client-users/${id}/permissions`, permissions),
    );
    return response.data;
  },
};

// ============================================================
// SERVICES API
// ============================================================

export const servicesAPI = {
  getAll: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/services"),
    );
    return response.data;
  },

  getClientServices: async (clientId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/clients/${clientId}/services`),
    );
    return response.data;
  },

  assignServices: async (clientId: string, services: string[]) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(`/api/clients/${clientId}/services`, { services }),
    );
    return response.data;
  },

  updateServices: async (clientId: string, services: string[]) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(`/api/clients/${clientId}/services/ids`, { services }),
    );
    return response.data;
  },

  removeAllServices: async (clientId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(`/api/clients/${clientId}/services/clear/all`),
    );
    return response.data;
  },

  removeService: async (clientId: string, serviceId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(`/api/clients/${clientId}/services/${serviceId}`),
    );
    return response.data;
  },

  assignServicesByIds: async (clientId: string, serviceIds: string[]) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(`/api/clients/${clientId}/services/ids`, { service_ids: serviceIds }),
    );
    return response.data;
  },

  getServiceSummary: async (clientId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/clients/${clientId}/services/summary`),
    );
    return response.data;
  },

  getServiceById: async (clientId: string, serviceId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/clients/${clientId}/services/${serviceId}`),
    );
    return response.data;
  },

  getServiceByCode: async (clientId: string, serviceCode: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/clients/${clientId}/services/code/${serviceCode}`),
    );
    return response.data;
  },

  removeServiceByCode: async (clientId: string, serviceCode: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(`/api/clients/${clientId}/services/code/${serviceCode}`),
    );
    return response.data;
  },

  checkServiceAccess: async (clientId: string, serviceCode: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/clients/${clientId}/services/check/${serviceCode}`),
    );
    return response.data;
  },

  toggleService: async (clientId: string, serviceId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.patch(`/api/clients/${clientId}/services/${serviceId}/toggle`),
    );
    return response.data;
  },
};

// ============================================================
// MLA LAD PROJECT API
// ============================================================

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
  image_files?: File[] | null;
}

export interface MlaLadFilters {
  skip?: number;
  limit?: number;
  search?: string;
  sort_by?: string;
  order?: "asc" | "desc";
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

export interface ProjectsResponse {
  success: boolean;
  data: MlaLadProject[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const mlaladAPI = {
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const response = await retryRequest(() =>
      platformUsersClient.get<{
        success: boolean;
        data: DashboardSummary;
      }>("/api/mlalad/dashboard/summary"),
    );
    return response.data.data;
  },

  getProjects: async (
    filters: MlaLadFilters = {},
  ): Promise<ProjectsResponse> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, String(value));
      }
    });
    const query = params.toString();
    const url = query
      ? `/api/mlalad/projects/filter?${query}`
      : "/api/mlalad/projects/filter";
    const response = await retryRequest(() =>
      platformUsersClient.get<ProjectsResponse>(url),
    );
    return response.data;
  },

  getProject: async (id: string): Promise<MlaLadProject> => {
    const response = await retryRequest(() =>
      platformUsersClient.get<{
        success: boolean;
        data: MlaLadProject;
      }>(`/api/mlalad/projects/${id}`),
    );
    return response.data.data;
  },

  createProject: async (formData: FormData): Promise<MlaLadProject> => {
    const response = await retryRequest(() =>
      platformUsersClient.post<{
        success: boolean;
        data: MlaLadProject;
      }>("/api/mlalad/projects", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    );
    return response.data.data;
  },

  updateProject: async (
    id: string,
    formData: FormData,
  ): Promise<MlaLadProject> => {
    const response = await retryRequest(() =>
      platformUsersClient.put<{
        success: boolean;
        data: MlaLadProject;
      }>(`/api/mlalad/projects/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    );
    return response.data.data;
  },

  deleteProject: async (id: string): Promise<void> => {
    await retryRequest(() =>
      platformUsersClient.delete(`/api/mlalad/projects/${id}`),
    );
  },

  getHierarchyTree: async (): Promise<HierarchyTreeResponse> => {
    const response = await retryRequest(() =>
      platformUsersClient.get<HierarchyTreeResponse>(
        "/api/v1/hierarchy/master/tree?is_active=true",
      ),
    );
    return response.data;
  },

  getLatestProjectCode: async (year: number): Promise<{ code: string }> => {
    try {
      const response = await retryRequest(() =>
        platformUsersClient.get<{
          success: boolean;
          data: MlaLadProject[];
        }>(
          `/api/mlalad/projects/filter?sort_by=created_at&order=desc&limit=100`,
        ),
      );

      const projects = response.data.data || [];

      const yearStr = year.toString();
      let maxNumber = 0;

      for (const project of projects) {
        if (project.project_code && project.project_code.includes(yearStr)) {
          const parts = project.project_code.split("-");
          if (parts.length === 3) {
            const num = parseInt(parts[2], 10);
            if (!isNaN(num) && num > maxNumber) {
              maxNumber = num;
            }
          }
        }
      }

      const code = `MLA-${year}-${String(maxNumber).padStart(3, "0")}`;
      return { code };
    } catch (error) {
      console.error("Error fetching latest project code:", error);
      const code = `MLA-${year}-${String(0).padStart(3, "0")}`;
      return { code };
    }
  },
};

// ============================================================
// CLIENT ROLE API
// ============================================================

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
  role: "MLA" | "MP" | "MLA_MINISTER" | "MP_MINISTER" | "PRESIDENT" | "OTHER";
  tabs: string[];
  hierarchy_levels: string[];
  available_project_types?: string[];
  default_project_type?: string;
}

export const clientRoleAPI = {
  getMyRole: async (): Promise<ClientRoleResponse> => {
    const response = await retryRequest(() =>
      apiClient.get("/api/client-role/me"),
    );
    return response.data;
  },

  getClientRole: async (clientId: string): Promise<ClientRoleResponse> => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/client-role/${clientId}`),
    );
    return response.data;
  },
};

// ============================================================
// DEVELOPMENT PROJECTS API
// ============================================================

export interface DevelopmentProject {
  id?: string;
  project_code: string;
  project_name: string;
  project_type: string;
  project_category?: string;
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
  project_status?:
    | "Planning"
    | "In Progress"
    | "Completed"
    | "Delayed"
    | "On Hold"
    | "Cancelled";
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
  by_category?: Record<string, number>;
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

export const developmentProjectsAPI = {
  getStats: async (): Promise<ProjectStats> => {
    try {
      const response = await retryRequest(() =>
        apiClient.get("/api/development/projects?view=stats"),
      );
      return response.data;
    } catch (error) {
      console.warn("Stats endpoint not available, using default stats");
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
    project_category?: string;
    fund_source?: string;
    state_id?: string;
    country_id?: string;
    skip?: number;
    limit?: number;
  }): Promise<ProjectListResponse> => {
    const response = await retryRequest(() =>
      apiClient.get("/api/development/projects", { params }),
    );
    return response.data;
  },

  getProject: async (projectId: string): Promise<DevelopmentProject> => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/development/projects/${projectId}`),
    );
    return response.data;
  },

  createProject: async (data: {
    project_code: string;
    project_name: string;
    project_type: string;
    project_category?: string;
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
    project_status?:
      | "Planning"
      | "In Progress"
      | "Completed"
      | "Delayed"
      | "On Hold"
      | "Cancelled";
    fund_source?: string;
    client_id?: string;
    created_by?: string;
  }): Promise<DevelopmentProject> => {
    const response = await retryRequest(() =>
      apiClient.post("/api/development/projects", data),
    );
    return response.data;
  },

  createProjectWithImages: async (
    formData: FormData,
  ): Promise<DevelopmentProject> => {
    const response = await retryRequest(() =>
      apiClient.post("/api/development/projects", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }),
    );
    return response.data;
  },

  updateProject: async (
    projectId: string,
    data: Partial<DevelopmentProject>,
  ): Promise<DevelopmentProject> => {
    const response = await retryRequest(() =>
      apiClient.put(`/api/development/projects/${projectId}`, data),
    );
    return response.data;
  },

  patchProjectWithImages: async (
    projectId: string,
    formData: FormData,
  ): Promise<DevelopmentProject> => {
    const response = await retryRequest(() =>
      apiClient.patch(`/api/development/projects/${projectId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }),
    );
    return response.data;
  },

  deleteProject: async (projectId: string): Promise<void> => {
    await retryRequest(() =>
      apiClient.delete(`/api/development/projects/${projectId}`),
    );
  },

  updateProgress: async (
    projectId: string,
    progress: number,
    status?: string,
  ): Promise<DevelopmentProject> => {
    const response = await retryRequest(() =>
      apiClient.post(`/api/development/projects/${projectId}/progress`, {
        progress_percentage: progress,
        project_status: status,
      }),
    );
    return response.data;
  },

  getImages: async (projectId: string): Promise<any[]> => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/development/projects/${projectId}/images`),
    );
    return response.data;
  },

  addImage: async (projectId: string, formData: FormData): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.post(
        `/api/development/projects/${projectId}/images`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      ),
    );
    return response.data;
  },

  removeImage: async (projectId: string, imageId: string): Promise<void> => {
    await retryRequest(() =>
      apiClient.delete(
        `/api/development/projects/${projectId}/images/${imageId}`,
      ),
    );
  },

  createVisit: async (projectId: string, data: any): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.post(`/api/development/projects/${projectId}/visits`, data),
    );
    return response.data;
  },

  createVisitWithCheckpoints: async (
    projectId: string,
    data: CreateVisitWithCheckpointsPayload,
  ): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.post(
        `/api/development/projects/${projectId}/visits-with-checkpoints`,
        data,
      ),
    );
    return response.data;
  },

  getVisits: async (params?: {
    project_id?: string;
    status?: string;
    skip?: number;
    limit?: number;
  }): Promise<any[]> => {
    const response = await retryRequest(() =>
      apiClient.get("/api/development/visits", { params }),
    );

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
    const response = await retryRequest(() =>
      apiClient.get("/api/development/visits", {
        params: { visit_id: visitId },
      }),
    );

    if (response.data) {
      if (
        response.data.visits &&
        Array.isArray(response.data.visits) &&
        response.data.visits.length > 0
      ) {
        return response.data.visits[0];
      }
      if (response.data.id) {
        return response.data;
      }
    }
    return null;
  },

  getVisitDetails: async (visitId: string): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/development/visits/${visitId}/details`),
    );
    return response.data;
  },

  updateVisit: async (visitId: string, data: any): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.put(`/api/development/visits/${visitId}`, data),
    );
    return response.data;
  },

  completeVisit: async (
    visitId: string,
    payload?: { findings?: string; recommendations?: string },
  ): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.post(
        `/api/development/visits/${visitId}/complete`,
        payload || {},
      ),
    );
    return response.data;
  },

  addTeamMembers: async (
    visitId: string,
    data: {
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
    },
  ): Promise<any[]> => {
    const response = await retryRequest(() =>
      apiClient.post(`/api/development/visits/${visitId}/team-members`, data),
    );
    return response.data;
  },

  getTeamMembers: async (visitId: string): Promise<any[]> => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/development/visits/${visitId}/team-members`),
    );
    return response.data;
  },

  removeTeamMember: async (
    visitId: string,
    memberId: string,
  ): Promise<void> => {
    await retryRequest(() =>
      apiClient.delete(
        `/api/development/visits/${visitId}/team-members/${memberId}`,
      ),
    );
  },

  addCheckpoint: async (visitId: string, data: any): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.post(`/api/development/visits/${visitId}/checkpoints`, data),
    );
    return response.data;
  },

  getCheckpoints: async (visitId: string): Promise<any[]> => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/development/visits/${visitId}/checkpoints`),
    );
    return response.data;
  },

  updateCheckpoint: async (checkpointId: string, data: any): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.put(
        `/api/development/visits/${checkpointId}/checkpoints`,
        data,
      ),
    );
    return response.data;
  },

  updateCheckpointStatus: async (
    checkpointId: string,
    status: string,
    remarks?: string,
  ): Promise<any> => {
    const response = await retryRequest(() =>
      apiClient.patch(
        `/api/development/checkpoints/${checkpointId}/status`,
        null,
        {
          params: {
            status: status,
            remarks: remarks || "",
          },
        },
      ),
    );
    return response.data;
  },

  getUpdates: async (projectId: string): Promise<any[]> => {
    const response = await retryRequest(() =>
      apiClient.get(`/api/development/projects/${projectId}/updates`),
    );
    return response.data;
  },
};

// ============================================================
// FLAT HIERARCHY API
// ============================================================

export const flatHierarchyAPI = {
  getFlatHierarchy: async (
    isActive: boolean = true,
  ): Promise<FlatHierarchyResponse> => {
    const response = await retryRequest(() =>
      apiClient.get("/api/v1/hierarchy/master/flat", {
        params: { is_active: isActive },
      }),
    );
    return response.data;
  },
};

// ============================================================
// HIERARCHY MASTER API
// ============================================================

export const hierarchyMasterAPI = {
  getTree: async (countryId?: string, isActive: boolean = true) => {
    const queryParams = new URLSearchParams();
    queryParams.append("is_active", String(isActive));
    if (countryId) queryParams.append("country_id", countryId);

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/hierarchy/master/tree?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getFlat: async (isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/hierarchy/master/flat?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  getCountryTree: async (countryId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/hierarchy/master/country/${countryId}/tree?is_active=${isActive}`,
      ),
    );
    return response.data;
  },
};

// ============================================================
// HIERARCHY IMPORT API
// ============================================================

export const hierarchyImportAPI = {
  importExcel: async (file: File, updateMode: boolean = false) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/hierarchy/import/assembly-blocks?update_mode=${updateMode}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      ),
    );
    return response.data;
  },

  importCSV: async (file: File, updateMode: boolean = false) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/hierarchy/import/assembly-blocks/csv?update_mode=${updateMode}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      ),
    );
    return response.data;
  },

  downloadTemplate: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        "/api/v1/hierarchy/import/assembly-blocks/template",
        {
          responseType: "blob",
        },
      ),
    );
    return response.data;
  },

  getStatus: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/v1/hierarchy/import/status"),
    );
    return response.data;
  },
};

// ============================================================
// VOTER API - UPDATED WITH ALL ENDPOINTS
// ============================================================

export const voterAPI = {
  // Search with pagination and filters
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
    sort_order?: "asc" | "desc";
    skip?: number;
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/voters/search?${queryParams.toString()}`),
    );
    return response.data;
  },

  // Get client voters with stats (combined)
  getClientVoters: async (clientId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/voters/client/${clientId}`),
    );
    return response.data;
  },

  // Get ALL voters for a client (no pagination)
  getAllVoters: async (clientId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/voters/client/${clientId}/all`),
    );
    return response.data;
  },

  // Get stats only
  getStats: async (clientId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/voters/client/${clientId}/stats`),
    );
    return response.data;
  },

  // Import Excel
  importExcel: async (clientId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/voters/import/excel/${clientId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      ),
    );
    return response.data;
  },

  // Export voters
  exportVoters: async (clientId: string, fields?: string[], filters?: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/voters/export/${clientId}`,
        { fields, filters },
        {
          responseType: "blob",
        },
      ),
    );
    return response.data;
  },

  // Assign voters to client
  assignVoters: async (clientId: string, voterIds: string[]) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(`/api/voters/client/${clientId}/assign`, {
        voter_ids: voterIds,
      }),
    );
    return response.data;
  },

  // Delete single voter
  deleteVoter: async (clientId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/voters/client/${clientId}/voter/${voterId}`,
      ),
    );
    return response.data;
  },

  // Bulk delete voters
  bulkDelete: async (clientId: string, voterIds: string[]) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(`/api/voters/client/${clientId}/voters/bulk`, {
        data: { voter_ids: voterIds },
      }),
    );
    return response.data;
  },
};

// ============================================================
// BOOTH MANAGEMENT APIS
// ============================================================

export const boothPresidentAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.booth_id) queryParams.append("booth_id", params.booth_id);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-presidents/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (recordId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-presidents/${recordId}/`,
      ),
    );
    return response.data;
  },

  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-presidents/booth/${boothId}/?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        "/api/v1/booth-management/booth-presidents/",
        data,
      ),
    );
    return response.data;
  },

  update: async (recordId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/booth-presidents/${recordId}/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/booth-management/booth-presidents/${recordId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  linkVoter: async (recordId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/booth-presidents/${recordId}/link-voter/${voterId}`,
      ),
    );
    return response.data;
  },
};

export const boothCommitteeAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.booth_id) queryParams.append("booth_id", params.booth_id);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-committees/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (recordId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-committees/${recordId}/`,
      ),
    );
    return response.data;
  },

  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-committees/booth/${boothId}/?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        "/api/v1/booth-management/booth-committees/",
        data,
      ),
    );
    return response.data;
  },

  update: async (recordId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/booth-committees/${recordId}/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/booth-management/booth-committees/${recordId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  linkVoter: async (recordId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/booth-committees/${recordId}/link-voter/${voterId}`,
      ),
    );
    return response.data;
  },
};

export const boothAgentAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.booth_id) queryParams.append("booth_id", params.booth_id);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-agents/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (recordId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-agents/${recordId}/`,
      ),
    );
    return response.data;
  },

  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-agents/booth/${boothId}/?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/v1/booth-management/booth-agents/", data),
    );
    return response.data;
  },

  update: async (recordId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/booth-agents/${recordId}/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/booth-management/booth-agents/${recordId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  linkVoter: async (recordId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/booth-agents/${recordId}/link-voter/${voterId}`,
      ),
    );
    return response.data;
  },
};

export const boothVolunteerAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.booth_id) queryParams.append("booth_id", params.booth_id);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-volunteers/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (recordId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-volunteers/${recordId}/`,
      ),
    );
    return response.data;
  },

  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-volunteers/booth/${boothId}/?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        "/api/v1/booth-management/booth-volunteers/",
        data,
      ),
    );
    return response.data;
  },

  update: async (recordId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/booth-volunteers/${recordId}/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/booth-management/booth-volunteers/${recordId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  linkVoter: async (recordId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/booth-volunteers/${recordId}/link-voter/${voterId}`,
      ),
    );
    return response.data;
  },
};

export const boothCaptainAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.booth_id) queryParams.append("booth_id", params.booth_id);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-captains/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (recordId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-captains/${recordId}/`,
      ),
    );
    return response.data;
  },

  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/booth-captains/booth/${boothId}/?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        "/api/v1/booth-management/booth-captains/",
        data,
      ),
    );
    return response.data;
  },

  update: async (recordId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/booth-captains/${recordId}/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/booth-management/booth-captains/${recordId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  linkVoter: async (recordId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/booth-captains/${recordId}/link-voter/${voterId}`,
      ),
    );
    return response.data;
  },
};

export const pagePramukhAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.booth_id) queryParams.append("booth_id", params.booth_id);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/page-pramukhs/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (recordId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/page-pramukhs/${recordId}/`,
      ),
    );
    return response.data;
  },

  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/page-pramukhs/booth/${boothId}/?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/v1/booth-management/page-pramukhs/", data),
    );
    return response.data;
  },

  update: async (recordId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/page-pramukhs/${recordId}/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/booth-management/page-pramukhs/${recordId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  linkVoter: async (recordId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/page-pramukhs/${recordId}/link-voter/${voterId}`,
      ),
    );
    return response.data;
  },
};

export const pollingAgentAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.booth_id) queryParams.append("booth_id", params.booth_id);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/polling-agents/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (recordId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/polling-agents/${recordId}/`,
      ),
    );
    return response.data;
  },

  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/polling-agents/booth/${boothId}/?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        "/api/v1/booth-management/polling-agents/",
        data,
      ),
    );
    return response.data;
  },

  update: async (recordId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/polling-agents/${recordId}/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/booth-management/polling-agents/${recordId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  linkVoter: async (recordId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/polling-agents/${recordId}/link-voter/${voterId}`,
      ),
    );
    return response.data;
  },
};

export const countingAgentAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    booth_id?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.booth_id) queryParams.append("booth_id", params.booth_id);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/counting-agents/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (recordId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/counting-agents/${recordId}/`,
      ),
    );
    return response.data;
  },

  getByBooth: async (boothId: string, isActive: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/counting-agents/booth/${boothId}/?is_active=${isActive}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        "/api/v1/booth-management/counting-agents/",
        data,
      ),
    );
    return response.data;
  },

  update: async (recordId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/counting-agents/${recordId}/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (recordId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/booth-management/counting-agents/${recordId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  linkVoter: async (recordId: string, voterId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/counting-agents/${recordId}/link-voter/${voterId}`,
      ),
    );
    return response.data;
  },
};

// ============================================================
// BOOTH DASHBOARD API
// ============================================================

export const boothDashboardAPI = {
  getDashboard: async (clientId: string, boothId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}/`,
      ),
    );
    return response.data;
  },

  updateDashboard: async (clientId: string, boothId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(
        `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}/`,
        data,
      ),
    );
    return response.data;
  },

  getAllClientDashboards: async (
    clientId: string,
    skip: number = 0,
    limit: number = 100,
  ) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/dashboards/client/${clientId}/?skip=${skip}&limit=${limit}`,
      ),
    );
    return response.data;
  },

  getStats: async (clientId: string, boothId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}/stats/`,
      ),
    );
    return response.data;
  },

  getWithVoters: async (
    clientId: string,
    boothId: string,
    skip: number = 0,
    limit: number = 100,
  ) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}/voters/?skip=${skip}&limit=${limit}`,
      ),
    );
    return response.data;
  },

  refreshDashboard: async (clientId: string, boothId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/booth-management/dashboards/client/${clientId}/booth/${boothId}/refresh/`,
      ),
    );
    return response.data;
  },

  getSummary: async (clientId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/booth-management/dashboards/client/${clientId}/summary/`,
      ),
    );
    return response.data;
  },
};

// ============================================================
// NEWS API
// ============================================================

export const newsAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    client_code?: string;
    status?: string;
    category?: string;
    is_featured?: boolean;
    is_breaking?: boolean;
    is_active?: boolean;
    search?: string;
    from_date?: string;
    to_date?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.client_code)
      queryParams.append("client_code", params.client_code);
    if (params?.status) queryParams.append("status", params.status);
    if (params?.category) queryParams.append("category", params.category);
    if (params?.is_featured !== undefined)
      queryParams.append("is_featured", String(params.is_featured));
    if (params?.is_breaking !== undefined)
      queryParams.append("is_breaking", String(params.is_breaking));
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));
    if (params?.search) queryParams.append("search", params.search);
    if (params?.from_date) queryParams.append("from_date", params.from_date);
    if (params?.to_date) queryParams.append("to_date", params.to_date);

    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/v1/news/?${queryParams.toString()}`),
    );
    return response.data;
  },

  getById: async (newsId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/v1/news/${newsId}/`),
    );
    return response.data;
  },

  getByClient: async (
    clientId?: string,
    clientCode?: string,
    status?: string,
  ) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append("client_id", clientId);
    if (clientCode) queryParams.append("client_code", clientCode);
    if (status) queryParams.append("status", status);

    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/v1/news/client/?${queryParams.toString()}`),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/v1/news/", data),
    );
    return response.data;
  },

  update: async (newsId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/v1/news/${newsId}/`, data),
    );
    return response.data;
  },

  delete: async (newsId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/news/${newsId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  incrementView: async (newsId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(`/api/v1/news/${newsId}/increment-view/`),
    );
    return response.data;
  },

  getStats: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/v1/news/summary/stats/"),
    );
    return response.data;
  },
};

// ============================================================
// SOCIAL MEDIA API
// ============================================================

export const socialMediaAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    client_code?: string;
    is_active?: boolean;
    has_facebook?: boolean;
    has_twitter?: boolean;
    has_instagram?: boolean;
    has_youtube?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.client_code)
      queryParams.append("client_code", params.client_code);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));
    if (params?.has_facebook !== undefined)
      queryParams.append("has_facebook", String(params.has_facebook));
    if (params?.has_twitter !== undefined)
      queryParams.append("has_twitter", String(params.has_twitter));
    if (params?.has_instagram !== undefined)
      queryParams.append("has_instagram", String(params.has_instagram));
    if (params?.has_youtube !== undefined)
      queryParams.append("has_youtube", String(params.has_youtube));

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/social-media/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  getById: async (id: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/v1/social-media/${id}/`),
    );
    return response.data;
  },

  getByClient: async (clientId?: string, clientCode?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append("client_id", clientId);
    if (clientCode) queryParams.append("client_code", clientCode);

    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/social-media/client/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/v1/social-media/", data),
    );
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/v1/social-media/${id}/`, data),
    );
    return response.data;
  },

  upsert: async (clientId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(
        `/api/v1/social-media/client/${clientId}/upsert/`,
        data,
      ),
    );
    return response.data;
  },

  delete: async (id: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/social-media/${id}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  deleteByClient: async (clientId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/social-media/client/${clientId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  getStats: async () => {
    const response = await retryRequest(() =>
      platformUsersClient.get("/api/v1/social-media/summary/stats/"),
    );
    return response.data;
  },
};

// ============================================================
// ISSUES API
// ============================================================

export const issuesAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    client_id?: string;
    status?: string;
    category?: string;
    priority?: string;
    assigned_to?: string;
    created_by?: string;
    search?: string;
    from_date?: string;
    to_date?: string;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined)
      queryParams.append("skip", String(params.skip));
    if (params?.limit !== undefined)
      queryParams.append("limit", String(params.limit));
    if (params?.client_id) queryParams.append("client_id", params.client_id);
    if (params?.status) queryParams.append("status", params.status);
    if (params?.category) queryParams.append("category", params.category);
    if (params?.priority) queryParams.append("priority", params.priority);
    if (params?.assigned_to)
      queryParams.append("assigned_to", params.assigned_to);
    if (params?.created_by) queryParams.append("created_by", params.created_by);
    if (params?.search) queryParams.append("search", params.search);
    if (params?.from_date) queryParams.append("from_date", params.from_date);
    if (params?.to_date) queryParams.append("to_date", params.to_date);
    if (params?.is_active !== undefined)
      queryParams.append("is_active", String(params.is_active));

    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/v1/issues/?${queryParams.toString()}`),
    );
    return response.data;
  },

  getById: async (issueId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/v1/issues/${issueId}/`),
    );
    return response.data;
  },

  create: async (data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.post("/api/v1/issues/", data),
    );
    return response.data;
  },

  update: async (issueId: string, data: any) => {
    const response = await retryRequest(() =>
      platformUsersClient.put(`/api/v1/issues/${issueId}/`, data),
    );
    return response.data;
  },

  delete: async (issueId: string, softDelete: boolean = true) => {
    const response = await retryRequest(() =>
      platformUsersClient.delete(
        `/api/v1/issues/${issueId}/?soft_delete=${softDelete}`,
      ),
    );
    return response.data;
  },

  assign: async (issueId: string, assignedTo: string, notes?: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(`/api/v1/issues/${issueId}/assign/`, {
        assigned_to: assignedTo,
        notes,
      }),
    );
    return response.data;
  },

  resolve: async (
    issueId: string,
    resolvedNotes: string,
    feedback?: string,
    feedbackRating?: number,
  ) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(`/api/v1/issues/${issueId}/resolve/`, {
        resolved_notes: resolvedNotes,
        feedback,
        feedback_rating: feedbackRating,
      }),
    );
    return response.data;
  },

  addFeedback: async (issueId: string, feedback: string, rating: number) => {
    const response = await retryRequest(() =>
      platformUsersClient.post(`/api/v1/issues/${issueId}/feedback/`, {
        feedback,
        feedback_rating: rating,
      }),
    );
    return response.data;
  },

  getTimeline: async (issueId: string) => {
    const response = await retryRequest(() =>
      platformUsersClient.get(`/api/v1/issues/${issueId}/timeline/`),
    );
    return response.data;
  },

  getStats: async (clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append("client_id", clientId);
    const response = await retryRequest(() =>
      platformUsersClient.get(
        `/api/v1/issues/statistics/summary/?${queryParams.toString()}`,
      ),
    );
    return response.data;
  },
};

// ============================================================
// SCHEMES API
// ============================================================

export const schemesAPI = {
  getAll: async (params?: {
    client_id?: string;
    scheme_type?: string;
    status?: string;
    search?: string;
    skip?: number;
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.scheme_type) queryParams.append('scheme_type', params.scheme_type);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    
    const response = await platformUsersClient.get(
      `/api/schemes/?${queryParams.toString()}`
    );
    return response.data;
  },

  getById: async (schemeId: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/${schemeId}/?${queryParams.toString()}`
    );
    return response.data;
  },

  create: async (data: FormData) => {
    const response = await platformUsersClient.post('/api/schemes/', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  update: async (schemeId: string, data: FormData, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.put(
      `/api/schemes/${schemeId}/?${queryParams.toString()}`,
      data,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  delete: async (schemeId: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.delete(
      `/api/schemes/${schemeId}/?${queryParams.toString()}`
    );
    return response.data;
  },

  uploadImage: async (schemeId: string, imageFile: File, altText?: string, clientId?: string) => {
    const formData = new FormData();
    formData.append('image_file', imageFile);
    if (altText) formData.append('image_alt_text', altText);
    
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.post(
      `/api/schemes/${schemeId}/image/?${queryParams.toString()}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  removeImage: async (schemeId: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.delete(
      `/api/schemes/${schemeId}/image/?${queryParams.toString()}`
    );
    return response.data;
  },

  getVoters: async (schemeId: string, params?: {
    client_id?: string;
    status?: string;
    search?: string;
    skip?: number;
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    
    const response = await platformUsersClient.get(
      `/api/schemes/${schemeId}/voters/?${queryParams.toString()}`
    );
    return response.data;
  },

  uploadVoters: async (schemeId: string, file: File, defaultStatus?: string, clientId?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    if (defaultStatus) queryParams.append('default_status', defaultStatus);
    
    const response = await platformUsersClient.post(
      `/api/schemes/${schemeId}/upload-voters/?${queryParams.toString()}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  uploadSchemeWithVoters: async (file: File, defaultStatus?: string, clientId?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    if (defaultStatus) queryParams.append('default_status', defaultStatus);
    
    const response = await platformUsersClient.post(
      `/api/schemes/upload/?${queryParams.toString()}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  getDashboardGraphs: async (clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/dashboard/graphs/?${queryParams.toString()}`
    );
    return response.data;
  },

  getDashboardKPI: async (clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/dashboard/kpi/?${queryParams.toString()}`
    );
    return response.data;
  },

  getSchemeKPI: async (schemeId: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/${schemeId}/kpi/?${queryParams.toString()}`
    );
    return response.data;
  },

  getReport: async (schemeId: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/${schemeId}/report/?${queryParams.toString()}`
    );
    return response.data;
  },

  getAllReports: async (params?: { client_id?: string; skip?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    const response = await platformUsersClient.get(
      `/api/schemes/reports/all/?${queryParams.toString()}`
    );
    return response.data;
  },

  getDateRangeReports: async (startDate: string, endDate: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append('start_date', startDate);
    queryParams.append('end_date', endDate);
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/reports/date-range/?${queryParams.toString()}`
    );
    return response.data;
  },

  exportReport: async (schemeId: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/${schemeId}/export-report/?${queryParams.toString()}`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  exportAllReports: async (clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/export-reports/all/?${queryParams.toString()}`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  exportAllSchemes: async (clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/export/all/?${queryParams.toString()}`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  exportSchemeVoters: async (schemeId: string, status?: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    if (status) queryParams.append('status', status);
    const response = await platformUsersClient.get(
      `/api/schemes/${schemeId}/export/voters/?${queryParams.toString()}`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  exportDateRangeReport: async (startDate: string, endDate: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append('start_date', startDate);
    queryParams.append('end_date', endDate);
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/schemes/export-reports/date-range/?${queryParams.toString()}`,
      { responseType: 'blob' }
    );
    return response.data;
  },
};

// ============================================================
// SVEKSHA ANUDAN API
// ============================================================

import type {
  SvekshaAnudanBeneficiary,
  SvekshaAnudanDashboardResponse,
  SvekshaAnudanBeneficiariesResponse,
  SvekshaAnudanImportResponse,
  SvekshaAnudanFilterParams,
  SvekshaAnudanDashboardParams,
  CreateSvekshaAnudanBeneficiaryData,
  UpdateSvekshaAnudanBeneficiaryData,
} from "@/app/types/sveksha-anudan";

export const svekshaAnudanAPI = {
  getDashboard: async (params: SvekshaAnudanDashboardParams = {}): Promise<SvekshaAnudanDashboardResponse> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const query = queryParams.toString();
    const url = query ? `/api/sveksha-anudan/dashboard?${query}` : "/api/sveksha-anudan/dashboard";
    const response = await retryRequest(() =>
      apiClient.get<{ success: boolean; data: SvekshaAnudanDashboardResponse }>(url)
    );
    return response.data.data;
  },

  getBeneficiaries: async (params: SvekshaAnudanFilterParams = {}): Promise<SvekshaAnudanBeneficiariesResponse> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const query = queryParams.toString();
    const url = query ? `/api/sveksha-anudan/beneficiaries?${query}` : "/api/sveksha-anudan/beneficiaries";
    const response = await retryRequest(() =>
      apiClient.get<{ success: boolean; data: SvekshaAnudanBeneficiary[]; total: number; page: number; limit: number; pages: number }>(url)
    );
    return response.data;
  },

  getBeneficiary: async (id: string): Promise<SvekshaAnudanBeneficiary> => {
    const response = await retryRequest(() =>
      apiClient.get<{ success: boolean; data: SvekshaAnudanBeneficiary }>(`/api/sveksha-anudan/beneficiaries/${id}`)
    );
    return response.data.data;
  },

  createBeneficiary: async (data: CreateSvekshaAnudanBeneficiaryData): Promise<SvekshaAnudanBeneficiary> => {
    const response = await retryRequest(() =>
      apiClient.post<{ success: boolean; message: string; data: SvekshaAnudanBeneficiary }>(
        "/api/sveksha-anudan/beneficiaries",
        data
      )
    );
    return response.data.data;
  },

  updateBeneficiary: async (id: string, data: UpdateSvekshaAnudanBeneficiaryData): Promise<SvekshaAnudanBeneficiary> => {
    const response = await retryRequest(() =>
      apiClient.put<{ success: boolean; message: string; data: SvekshaAnudanBeneficiary }>(
        `/api/sveksha-anudan/beneficiaries/${id}`,
        data
      )
    );
    return response.data.data;
  },

  deleteBeneficiary: async (id: string): Promise<void> => {
    await retryRequest(() =>
      apiClient.delete(`/api/sveksha-anudan/beneficiaries/${id}`)
    );
  },

  importBeneficiaries: async (file: File): Promise<SvekshaAnudanImportResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await retryRequest(() =>
      apiClient.post<{ success: boolean; data: SvekshaAnudanImportResponse }>(
        "/api/sveksha-anudan/beneficiaries/import",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      )
    );
    return response.data.data;
  },

  exportExcel: async (params: SvekshaAnudanFilterParams = {}): Promise<Blob> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const query = queryParams.toString();
    const url = query ? `/api/sveksha-anudan/beneficiaries/export/excel?${query}` : "/api/sveksha-anudan/beneficiaries/export/excel";
    const response = await retryRequest(() =>
      apiClient.get(url, {
        responseType: "blob",
      })
    );
    return response.data;
  },

  exportCSV: async (params: SvekshaAnudanFilterParams = {}): Promise<Blob> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const query = queryParams.toString();
    const url = query ? `/api/sveksha-anudan/beneficiaries/export/csv?${query}` : "/api/sveksha-anudan/beneficiaries/export/csv";
    const response = await retryRequest(() =>
      apiClient.get(url, {
        responseType: "blob",
      })
    );
    return response.data;
  },

  exportPDF: async (params: SvekshaAnudanFilterParams = {}): Promise<Blob> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const query = queryParams.toString();
    const url = query ? `/api/sveksha-anudan/beneficiaries/export/pdf?${query}` : "/api/sveksha-anudan/beneficiaries/export/pdf";
    const response = await retryRequest(() =>
      apiClient.get(url, {
        responseType: "blob",
      })
    );
    return response.data;
  },
};

// ============================================
// IMPORTANT PERSON TYPES API - CORRECTED
// ============================================

export const importantPersonTypesAPI = {
  getAll: async (params?: {
    client_id?: string;
    skip?: number;
    limit?: number;
    is_active?: boolean;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));

    const response = await platformUsersClient.get(
      `/api/v1/booth-management/important-person-types/?${queryParams.toString()}`
    );
    return response.data;
  },

  getById: async (typeId: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/important-person-types/${typeId}/?${queryParams.toString()}`
    );
    return response.data;
  },

  create: async (data: {
    name: string;
    code: string;
    description?: string;
    color_code?: string;
    icon?: string;
    priority?: number;
    is_active?: boolean;
    client_id: string;
  }) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/important-person-types/',
      data
    );
    return response.data;
  },

  update: async (
    typeId: string,
    data: {
      name?: string;
      code?: string;
      description?: string;
      color_code?: string;
      icon?: string;
      priority?: number;
      is_active?: boolean;
    },
    clientId?: string
  ) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/important-person-types/${typeId}/?${queryParams.toString()}`,
      data
    );
    return response.data;
  },

  delete: async (typeId: string, clientId?: string, softDelete: boolean = true) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    queryParams.append('soft_delete', String(softDelete));
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/important-person-types/${typeId}/?${queryParams.toString()}`
    );
    return response.data;
  },
};

// ============================================
// IMPORTANT PERSONS API - CORRECTED
// ============================================

export const importantPersonsAPI = {
  getAll: async (params?: {
    client_id?: string;
    skip?: number;
    limit?: number;
    booth_id?: string;
    person_type_id?: string;
    is_active?: boolean;
    search?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.client_id) queryParams.append('client_id', params.client_id);
    if (params?.skip !== undefined) queryParams.append('skip', String(params.skip));
    if (params?.limit !== undefined) queryParams.append('limit', String(params.limit));
    if (params?.booth_id) queryParams.append('booth_id', params.booth_id);
    if (params?.person_type_id) queryParams.append('person_type_id', params.person_type_id);
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    if (params?.search) queryParams.append('search', params.search);

    const response = await platformUsersClient.get(
      `/api/v1/booth-management/important-persons/?${queryParams.toString()}`
    );
    return response.data;
  },

  getById: async (personId: string, clientId?: string) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/important-persons/${personId}/?${queryParams.toString()}`
    );
    return response.data;
  },

  create: async (data: {
    full_name: string;
    father_name: string;
    mother_name?: string;
    gender: string;
    date_of_birth?: string;
    age?: number;
    email: string;
    phone: string;
    alternate_phone?: string;
    whatsapp_number?: string;
    address: string;
    city?: string;
    state?: string;
    pincode?: string;
    voter_id?: string;
    aadhar_number?: string;
    pan_number?: string;
    profile_image?: string;
    designation?: string;
    organization?: string;
    notes?: string;
    is_active?: boolean;
    is_verified?: boolean;
    client_id: string;
    booth_id: string;
    person_type_id: string;
  }) => {
    const response = await platformUsersClient.post(
      '/api/v1/booth-management/important-persons/',
      data
    );
    return response.data;
  },

  update: async (
    personId: string,
    data: {
      full_name?: string;
      father_name?: string;
      mother_name?: string;
      gender?: string;
      date_of_birth?: string;
      age?: number;
      email?: string;
      phone?: string;
      alternate_phone?: string;
      whatsapp_number?: string;
      address?: string;
      city?: string;
      state?: string;
      pincode?: string;
      voter_id?: string;
      aadhar_number?: string;
      pan_number?: string;
      profile_image?: string;
      designation?: string;
      organization?: string;
      notes?: string;
      is_active?: boolean;
      is_verified?: boolean;
      booth_id?: string;
      person_type_id?: string;
    },
    clientId?: string
  ) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    const response = await platformUsersClient.put(
      `/api/v1/booth-management/important-persons/${personId}/?${queryParams.toString()}`,
      data
    );
    return response.data;
  },

  delete: async (personId: string, clientId?: string, softDelete: boolean = true) => {
    const queryParams = new URLSearchParams();
    if (clientId) queryParams.append('client_id', clientId);
    queryParams.append('soft_delete', String(softDelete));
    const response = await platformUsersClient.delete(
      `/api/v1/booth-management/important-persons/${personId}/?${queryParams.toString()}`
    );
    return response.data;
  },

  import: async (clientId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const queryParams = new URLSearchParams();
    queryParams.append('client_id', clientId);
    const response = await platformUsersClient.post(
      `/api/v1/booth-management/important-persons/import?${queryParams.toString()}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  getStats: async (clientId: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append('client_id', clientId);
    const response = await platformUsersClient.get(
      `/api/v1/booth-management/important-persons/statistics/summary?${queryParams.toString()}`
    );
    return response.data;
  },
};

// ============================================================
// EXPORT DEFAULT
// ============================================================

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
  newsAPI,
  socialMediaAPI,
  hierarchyImportAPI,
  issuesAPI,
  hierarchyMasterAPI,
  schemesAPI,
  importantPersonTypesAPI,
  importantPersonsAPI,
  platformUsersClient,
  apiClient,
};