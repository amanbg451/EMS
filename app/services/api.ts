import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://97.74.90.66:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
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

export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post("/auth/login", {
      email,
      password,
    });
    return response.data;
  },
};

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
      `${basePath}${id}/?soft_delete=${softDelete}`,
    );
    return response.data;
  },

  getChildren: async (parentId: string, childEndpoint: string) => {
    const response = await apiClient.get(
      `${basePath}${parentId}/${childEndpoint}`,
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

export default {
  authAPI,
  hierarchyAPI,
  apiClient,
};
