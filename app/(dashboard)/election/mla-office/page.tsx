"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  File,
  Calendar,
  Briefcase,
  Loader2,
  AlertCircle,
  Building2,
  MapPin,
  UserCog,
  X,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/app/services/api";

// Import all modules
import { VisitorsModule } from "./visitor-module/page";
import { FileTrackingModule } from "./file_tracking-module/page";
import { JansabhaModule } from "./jansabha-module/page";
import { VisitsModule } from "./visits-module/page";

// ============================================================
// TYPES
// ============================================================

interface ClientRoleResponse {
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

// ============================================================
// TOAST SYSTEM
// ============================================================

interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive" | "success";
}

const ToastContainer = ({ toasts, onRemove }: { toasts: Toast[]; onRemove: (id: string) => void }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md w-full">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className={`p-4 rounded-xl shadow-lg border ${
              toast.variant === "destructive"
                ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                : toast.variant === "success"
                ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <p className={`font-semibold ${
                  toast.variant === "destructive"
                    ? "text-red-800 dark:text-red-300"
                    : toast.variant === "success"
                    ? "text-green-800 dark:text-green-300"
                    : "text-slate-900 dark:text-white"
                }`}>
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => onRemove(toast.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

// ============================================================
// MAIN PAGE
// ============================================================

export default function MLAOfficeManagementPage() {
  const router = useRouter();

  // ============================================================
  // TOAST STATE
  // ============================================================
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = {
    success: (title: string, description?: string) => {
      const id = Date.now().toString();
      setToasts((prev) => [...prev, { id, title, description, variant: "success" }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
    },
    error: (title: string, description?: string) => {
      const id = Date.now().toString();
      setToasts((prev) => [...prev, { id, title, description, variant: "destructive" }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
    },
    info: (title: string, description?: string) => {
      const id = Date.now().toString();
      setToasts((prev) => [...prev, { id, title, description, variant: "default" }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
    },
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // ============================================================
  // CLIENT ROLE STATE
  // ============================================================
  const [clientRole, setClientRole] = useState<ClientRoleResponse | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);

  // ============================================================
  // ACTIVE TAB STATE
  // ============================================================
  const [activeModule, setActiveModule] = useState<"visitors" | "files" | "jansabha" | "visits">("visitors");

  // ============================================================
  // API SERVICES
  // ============================================================

  const clientRoleAPI = {
    getMyRole: async (): Promise<ClientRoleResponse> => {
      const response = await apiClient.get("/api/client-role/me");
      return response.data;
    },
  };

  // These will be passed to the modules
  const visitorAPI = {
    getAll: async (params: any) => {
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, String(value));
        }
      });
      const response = await apiClient.get(`/api/mla-office/visitors?${queryParams.toString()}`);
      return response.data;
    },
    getById: async (id: string, client_id: string) => {
      const response = await apiClient.get(`/api/mla-office/visitors/${id}`, { params: { client_id } });
      return response.data;
    },
    create: async (data: any) => {
      const response = await apiClient.post("/api/mla-office/visitors", data);
      return response.data;
    },
    update: async (id: string, data: any) => {
      const response = await apiClient.put(`/api/mla-office/visitors/${id}`, data);
      return response.data;
    },
    delete: async (id: string) => {
      await apiClient.delete(`/api/mla-office/visitors/${id}`);
    },
    checkIn: async (id: string, data: any) => {
      const response = await apiClient.post(`/api/mla-office/visitors/${id}/check-in`, data);
      return response.data;
    },
    checkOut: async (id: string) => {
      const response = await apiClient.post(`/api/mla-office/visitors/${id}/check-out`);
      return response.data;
    },
  };

  const fileTrackingAPI = {
    getAll: async (params: any) => {
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, String(value));
        }
      });
      const response = await apiClient.get(`/api/mla-office/file-tracking?${queryParams.toString()}`);
      return response.data;
    },
    getById: async (id: string, client_id: string) => {
      const response = await apiClient.get(`/api/mla-office/file-tracking/${id}`, { params: { client_id } });
      return response.data;
    },
    create: async (formData: FormData) => {
      const response = await apiClient.post("/api/mla-office/file-tracking", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    update: async (id: string, formData: FormData) => {
      const response = await apiClient.patch(`/api/mla-office/file-tracking/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    delete: async (id: string) => {
      await apiClient.delete(`/api/mla-office/file-tracking/${id}`);
    },
    createVersion: async (id: string, formData: FormData) => {
      const response = await apiClient.post(`/api/mla-office/file-tracking/${id}/versions`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    getVersions: async (id: string) => {
      const response = await apiClient.get(`/api/mla-office/file-tracking/${id}/versions`);
      return response.data;
    },
    archive: async (id: string) => {
      const response = await apiClient.post(`/api/mla-office/file-tracking/${id}/archive`);
      return response.data;
    },
    unarchive: async (id: string) => {
      const response = await apiClient.post(`/api/mla-office/file-tracking/${id}/unarchive`);
      return response.data;
    },
  };

  const jansabhaAPI = {
    getAll: async (params: any) => {
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, String(value));
        }
      });
      const response = await apiClient.get(`/api/mla-office/jansabha?${queryParams.toString()}`);
      return response.data;
    },
    getById: async (id: string, client_id: string) => {
      const response = await apiClient.get(`/api/mla-office/jansabha/${id}`, { params: { client_id } });
      return response.data;
    },
    create: async (formData: FormData) => {
      const response = await apiClient.post("/api/mla-office/jansabha", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    update: async (id: string, formData: FormData) => {
      const response = await apiClient.put(`/api/mla-office/jansabha/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    delete: async (id: string) => {
      await apiClient.delete(`/api/mla-office/jansabha/${id}`);
    },
    updateAgenda: async (id: string, data: any) => {
      const response = await apiClient.put(`/api/mla-office/jansabha/${id}/agenda`, data);
      return response.data;
    },
    updateAgendaMinutes: async (agendaId: string, minutes: string) => {
      const response = await apiClient.patch(`/api/mla-office/jansabha/agenda/${agendaId}/minutes?minutes=${encodeURIComponent(minutes)}`);
      return response.data;
    },
    updateAgendaProgress: async (agendaId: string, progress: number) => {
      const response = await apiClient.patch(`/api/mla-office/jansabha/agenda/${agendaId}/progress?progress=${progress}`);
      return response.data;
    },
    addAttendee: async (id: string, data: any) => {
      const response = await apiClient.post(`/api/mla-office/jansabha/${id}/attendees`, data);
      return response.data;
    },
    markAttendeePresent: async (attendeeId: string) => {
      const response = await apiClient.patch(`/api/mla-office/jansabha/attendees/${attendeeId}/present`);
      return response.data;
    },
    removeAttendee: async (attendeeId: string) => {
      await apiClient.delete(`/api/mla-office/jansabha/attendees/${attendeeId}`);
    },
    addDocument: async (id: string, formData: FormData) => {
      const response = await apiClient.post(`/api/mla-office/jansabha/${id}/documents`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    getDocuments: async (id: string) => {
      const response = await apiClient.get(`/api/mla-office/jansabha/${id}/documents`);
      return response.data;
    },
    deleteDocument: async (documentId: string) => {
      await apiClient.delete(`/api/mla-office/jansabha/documents/${documentId}`);
    },
  };

  const visitAPI = {
    getAll: async (params: any) => {
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, String(value));
        }
      });
      const response = await apiClient.get(`/api/mla-office/visits?${queryParams.toString()}`);
      return response.data;
    },
    getStats: async (client_id: string) => {
      const response = await apiClient.get(`/api/mla-office/visits/stats`, { params: { client_id } });
      return response.data;
    },
    getById: async (id: string, client_id: string) => {
      const response = await apiClient.get(`/api/mla-office/visits/${id}`, { params: { client_id } });
      return response.data;
    },
    create: async (data: any) => {
      const response = await apiClient.post("/api/mla-office/visits", data);
      return response.data;
    },
    update: async (id: string, data: any) => {
      const response = await apiClient.put(`/api/mla-office/visits/${id}`, data);
      return response.data;
    },
    delete: async (id: string) => {
      await apiClient.delete(`/api/mla-office/visits/${id}`);
    },
    updateStatus: async (id: string, status: string) => {
      const response = await apiClient.patch(`/api/mla-office/visits/${id}/status`, { status });
      return response.data;
    },
    updateResolution: async (id: string, resolution: string, status: string) => {
      const response = await apiClient.patch(`/api/mla-office/visits/${id}/resolution`, { resolution, status });
      return response.data;
    },
  };

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchClientRole = async () => {
    try {
      setLoadingRole(true);
      const role = await clientRoleAPI.getMyRole();
      setClientRole(role);
    } catch (error: any) {
      console.error("Error fetching client role:", error);
      toast.error("Authentication Error", "Please login again to access this page.");
      if (error.response?.status === 401) {
        router.push("/login");
        return;
      }
    } finally {
      setLoadingRole(false);
    }
  };

  useEffect(() => {
    fetchClientRole();
  }, []);

  // ============================================================
  // MAIN RENDER
  // ============================================================

  if (loadingRole) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-3 text-slate-500 dark:text-slate-400">Loading user profile...</span>
      </div>
    );
  }

  if (!clientRole) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Access Denied</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2">You don't have permission to access this page.</p>
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => router.push("/")}
          >
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "visitors", label: "Visitors", icon: Users },
    { id: "files", label: "File Tracking", icon: File },
    { id: "jansabha", label: "Jan Sabha", icon: Calendar },
    { id: "visits", label: "Visits", icon: Briefcase },
  ];

  return (
    <>
      {/* Toast Container */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              MLA Office Management
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
              <Building2 className="h-4 w-4" />
              {clientRole.client_name} ({clientRole.client_code})
              {clientRole.constituency && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <MapPin className="h-4 w-4" />
                  {clientRole.constituency}
                </>
              )}
              {clientRole.party && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  {clientRole.party}
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 px-3 py-1">
              <UserCog className="h-3 w-3 mr-1" />
              {clientRole.role}
            </Badge>
          </div>
        </div>

        {/* Module Tabs */}
        <Tabs
          value={activeModule}
          onValueChange={(v) => setActiveModule(v as typeof activeModule)}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-4 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {tabs.map((tab) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:shadow-sm transition-all"
              >
                <tab.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="visitors" className="mt-6">
            <VisitorsModule 
              clientId={clientRole.client_id} 
              visitorAPI={visitorAPI} 
              toast={toast} 
            />
          </TabsContent>

          <TabsContent value="files" className="mt-6">
            <FileTrackingModule 
              clientId={clientRole.client_id} 
              fileTrackingAPI={fileTrackingAPI} 
              toast={toast} 
            />
          </TabsContent>

          <TabsContent value="jansabha" className="mt-6">
            <JansabhaModule 
              clientId={clientRole.client_id} 
              jansabhaAPI={jansabhaAPI} 
              toast={toast} 
            />
          </TabsContent>

          <TabsContent value="visits" className="mt-6">
            <VisitsModule 
              clientId={clientRole.client_id} 
              visitAPI={visitAPI} 
              toast={toast} 
            />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}