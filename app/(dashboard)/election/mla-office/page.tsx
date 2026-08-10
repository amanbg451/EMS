"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Users,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
  Loader2,
  Archive,
  File,
  Briefcase,
  AlertCircle,
  Check,
  ExternalLink,
  MoreVertical,
  UserCheck,
  UserX,
  Upload,
  X,
  FileText,
  Tag,
  Folder,
  Layers,
  CalendarDays,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";

import { apiClient } from "@/app/services/api";

// ============================================================
// CUSTOM SEPARATOR COMPONENT
// ============================================================

const Separator = ({ className = "" }: { className?: string }) => {
  return (
    <hr
      className={`my-4 border-slate-200 dark:border-slate-700 ${className}`}
    />
  );
};

// ============================================================
// CUSTOM ALERT DIALOG COMPONENTS
// ============================================================

interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

const AlertDialog = ({ open, onOpenChange, children }: AlertDialogProps) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-50 bg-white dark:bg-slate-900 rounded-lg shadow-lg max-w-md w-full mx-4">
        {children}
      </div>
    </div>
  );
};

const AlertDialogContent = ({ children }: { children: React.ReactNode }) => {
  return <div className="p-6">{children}</div>;
};

const AlertDialogHeader = ({ children }: { children: React.ReactNode }) => {
  return <div className="mb-4">{children}</div>;
};

const AlertDialogFooter = ({ children }: { children: React.ReactNode }) => {
  return <div className="flex justify-end gap-2 mt-6">{children}</div>;
};

const AlertDialogTitle = ({ children }: { children: React.ReactNode }) => {
  return (
    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
      {children}
    </h2>
  );
};

const AlertDialogDescription = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
      {children}
    </p>
  );
};

const AlertDialogAction = ({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) => {
  return (
    <Button onClick={onClick} className={className}>
      {children}
    </Button>
  );
};

const AlertDialogCancel = ({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) => {
  return (
    <Button variant="outline" onClick={onClick}>
      {children}
    </Button>
  );
};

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

// Visitor Types
interface Visitor {
  id: string;
  full_name: string;
  age?: number;
  date_of_birth?: string;
  gender?: string;
  email?: string;
  phone: string;
  alternate_phone?: string;
  address?: string;
  village?: string;
  district?: string;
  constituency?: string;
  state?: string;
  pincode?: string;
  id_proof_type?: string;
  id_proof_number?: string;
  purpose?: string;
  duration?: string;
  expected_duration?: string;
  visit_date?: string;
  visit_time?: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  client_id: string;
  created_by?: string;
  updated_by?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  files?: VisitorFile[];
  check_ins?: VisitorCheckIn[];
}

interface VisitorFile {
  id: string;
  visitor_id: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  description?: string;
  uploaded_by?: string;
  uploaded_at: string;
  is_active: boolean;
}

interface VisitorCheckIn {
  id: string;
  visitor_id: string;
  check_in_time: string;
  check_out_time?: string;
  checked_in_by?: string;
  checked_out_by?: string;
  notes?: string;
}

// File Tracking Types
interface FileTracking {
  id: string;
  file_name: string;
  file_description?: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  category?: string;
  sub_category?: string;
  tags?: string[];
  version: number;
  previous_version_id?: string;
  client_id: string;
  uploaded_by?: string;
  updated_by?: string;
  is_active: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  versions?: FileTrackingVersion[];
}

interface FileTrackingVersion {
  id: string;
  file_tracking_id: string;
  version_number: number;
  file_url: string;
  file_size?: number;
  uploaded_by?: string;
  uploaded_at: string;
  notes?: string;
}

// Jan Sabha Types
interface Jansabha {
  id: string;
  title: string;
  description?: string;
  purpose?: string;
  meeting_date: string;
  start_time?: string;
  end_time?: string;
  venue: string;
  district?: string;
  constituency?: string;
  state?: string;
  organizer?: string;
  contact_person?: string;
  contact_phone?: string;
  contact_email?: string;
  expected_attendees?: number;
  registered_attendees: number;
  status: "scheduled" | "ongoing" | "completed" | "cancelled";
  image_url?: string;
  key_highlights?: string[];
  client_id: string;
  created_by?: string;
  updated_by?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  agenda_items?: JansabhaAgenda[];
  attendees?: JansabhaAttendee[];
  documents?: JansabhaDocument[];
}

interface JansabhaAgenda {
  id: string;
  jansabha_id: string;
  title: string;
  description?: string;
  priority: "low" | "medium" | "high" | "urgent";
  start_time?: string;
  end_time?: string;
  duration?: string;
  status: "pending" | "in_progress" | "completed";
  minutes?: string;
  completed_at?: string;
  completed_by?: string;
  order: number;
  created_at: string;
  updated_at: string;
}

interface JansabhaAttendee {
  id: string;
  jansabha_id: string;
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  organization?: string;
  is_registered: boolean;
  is_present: boolean;
  registration_date?: string;
  check_in_time?: string;
  notes?: string;
  created_at: string;
}

interface JansabhaDocument {
  id: string;
  jansabha_id: string;
  document_name: string;
  document_url: string;
  document_type?: string;
  file_size?: number;
  description?: string;
  uploaded_by?: string;
  uploaded_at: string;
}

// Visit Types
interface Visit {
  id: string;
  visit_type:
    | "CITIZEN_VISITED_MLA"
    | "MLA_VISITED_CITIZEN"
    | "CITIZEN_VISITED_MINISTER"
    | "MINISTER_VISITED_CITIZEN";
  direction: "incoming" | "outgoing";
  person_level: "MLA" | "MP" | "MINISTER";
  office_level: "VIDHAN_SABHA" | "LOK_SABHA" | "STATE" | "PARLIAMENT";
  visit_date: string;
  visit_time?: string;
  duration?: string;
  location: string;
  venue?: string;
  mla_name: string;
  mla_role?: string;
  mla_constituency?: string;
  mla_department?: string;
  visitor_name?: string;
  visitor_voter_id?: string;
  visitor_village?: string;
  visitor_district?: string;
  visitor_constituency?: string;
  visitor_phone?: string;
  visitor_email?: string;
  visitor_occupation?: string;
  visitor_age?: number;
  visitor_gender?: string;
  visitor_caste?: string;
  purpose: string;
  remarks?: string;
  status:
    | "scheduled"
    | "pending"
    | "in_progress"
    | "resolved"
    | "approved"
    | "rejected"
    | "completed";
  visitor_frequency_count: number;
  is_first_visit: boolean;
  follow_up_date?: string;
  resolution?: string;
  documents?: string[];
  client_id: string;
  created_by?: string;
  updated_by?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  attachments?: VisitAttachment[];
  team_members?: VisitTeamMember[];
}

interface VisitAttachment {
  id: string;
  visit_id: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  description?: string;
  uploaded_by?: string;
  uploaded_at: string;
  is_active: boolean;
}

interface VisitTeamMember {
  id: string;
  visit_id: string;
  member_name: string;
  member_role?: string;
  member_designation?: string;
  member_phone?: string;
  member_email?: string;
  is_lead: boolean;
  added_at: string;
}

// API Response Types
interface VisitorListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: Visitor[];
}

interface FileTrackingListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: FileTracking[];
}

interface JansabhaListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: Jansabha[];
}

interface VisitListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: Visit[];
}

interface VisitStatsResponse {
  total_visits: number;
  pending: number;
  in_progress: number;
  resolved: number;
  approved: number;
  rejected: number;
  completed: number;
  incoming: number;
  outgoing: number;
  first_visits: number;
  multiple_visits: number;
  by_person_level: Record<string, number>;
  by_office_level: Record<string, number>;
}

// ============================================================
// API SERVICES
// ============================================================

const visitorAPI = {
  getAll: async (params: {
    client_id: string;
    skip?: number;
    limit?: number;
    status?: string;
    search?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<VisitorListResponse> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const response = await apiClient.get(
      `/api/mla-office/visitors?${queryParams.toString()}`,
    );
    return response.data;
  },

  getById: async (id: string, client_id: string): Promise<Visitor> => {
    const response = await apiClient.get(`/api/mla-office/visitors/${id}`, {
      params: { client_id },
    });
    return response.data;
  },

  create: async (data: any): Promise<Visitor> => {
    const response = await apiClient.post("/api/mla-office/visitors", data);
    return response.data;
  },

  update: async (id: string, data: any): Promise<Visitor> => {
    const response = await apiClient.put(
      `/api/mla-office/visitors/${id}`,
      data,
    );
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/mla-office/visitors/${id}`);
  },

  checkIn: async (
    id: string,
    data: { notes?: string },
  ): Promise<VisitorCheckIn> => {
    const response = await apiClient.post(
      `/api/mla-office/visitors/${id}/check-in`,
      data,
    );
    return response.data;
  },

  checkOut: async (id: string): Promise<VisitorCheckIn> => {
    const response = await apiClient.post(
      `/api/mla-office/visitors/${id}/check-out`,
    );
    return response.data;
  },

  addFile: async (id: string, data: any): Promise<VisitorFile> => {
    const response = await apiClient.post(
      `/api/mla-office/visitors/${id}/files`,
      data,
    );
    return response.data;
  },

  getFiles: async (id: string): Promise<VisitorFile[]> => {
    const response = await apiClient.get(
      `/api/mla-office/visitors/${id}/files`,
    );
    return response.data;
  },

  deleteFile: async (fileId: string): Promise<void> => {
    await apiClient.delete(`/api/mla-office/visitors/files/${fileId}`);
  },

  getCheckIns: async (id: string): Promise<VisitorCheckIn[]> => {
    const response = await apiClient.get(
      `/api/mla-office/visitors/${id}/check-ins`,
    );
    return response.data;
  },

  bulkImport: async (data: any): Promise<any> => {
    const response = await apiClient.post(
      "/api/mla-office/visitors/bulk-import",
      data,
    );
    return response.data;
  },
};

// Updated File Tracking API with multipart/form-data support
const fileTrackingAPI = {
  getAll: async (params: {
    client_id: string;
    skip?: number;
    limit?: number;
    category?: string;
    search?: string;
    is_archived?: boolean;
  }): Promise<FileTrackingListResponse> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const response = await apiClient.get(
      `/api/mla-office/file-tracking?${queryParams.toString()}`,
    );
    return response.data;
  },

  getById: async (id: string, client_id: string): Promise<FileTracking> => {
    const response = await apiClient.get(
      `/api/mla-office/file-tracking/${id}`,
      {
        params: { client_id },
      },
    );
    return response.data;
  },

  create: async (formData: FormData): Promise<FileTracking> => {
    const response = await apiClient.post(
      "/api/mla-office/file-tracking",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  },

  update: async (id: string, formData: FormData): Promise<FileTracking> => {
    const response = await apiClient.patch(
      `/api/mla-office/file-tracking/${id}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/mla-office/file-tracking/${id}`);
  },

  createVersion: async (
    id: string,
    formData: FormData,
  ): Promise<FileTrackingVersion> => {
    const response = await apiClient.post(
      `/api/mla-office/file-tracking/${id}/versions`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  },

  getVersions: async (id: string): Promise<FileTrackingVersion[]> => {
    const response = await apiClient.get(
      `/api/mla-office/file-tracking/${id}/versions`,
    );
    return response.data;
  },

  archive: async (id: string): Promise<FileTracking> => {
    const response = await apiClient.post(
      `/api/mla-office/file-tracking/${id}/archive`,
    );
    return response.data;
  },

  unarchive: async (id: string): Promise<FileTracking> => {
    const response = await apiClient.post(
      `/api/mla-office/file-tracking/${id}/unarchive`,
    );
    return response.data;
  },
};

const jansabhaAPI = {
  getAll: async (params: {
    client_id: string;
    skip?: number;
    limit?: number;
    status?: string;
    search?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<JansabhaListResponse> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const response = await apiClient.get(
      `/api/mla-office/jansabha?${queryParams.toString()}`,
    );
    return response.data;
  },

  getById: async (id: string, client_id: string): Promise<Jansabha> => {
    const response = await apiClient.get(`/api/mla-office/jansabha/${id}`, {
      params: { client_id },
    });
    return response.data;
  },

  create: async (data: any): Promise<Jansabha> => {
    const response = await apiClient.post("/api/mla-office/jansabha", data);
    return response.data;
  },

  update: async (id: string, data: any): Promise<Jansabha> => {
    const response = await apiClient.put(
      `/api/mla-office/jansabha/${id}`,
      data,
    );
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/mla-office/jansabha/${id}`);
  },

  updateAgenda: async (id: string, data: any): Promise<JansabhaAgenda[]> => {
    const response = await apiClient.put(
      `/api/mla-office/jansabha/${id}/agenda`,
      data,
    );
    return response.data;
  },

  updateAgendaMinutes: async (
    agendaId: string,
    minutes: string,
  ): Promise<JansabhaAgenda> => {
    const response = await apiClient.patch(
      `/api/mla-office/jansabha/agenda/${agendaId}/minutes?minutes=${encodeURIComponent(minutes)}`,
    );
    return response.data;
  },

  addAttendee: async (id: string, data: any): Promise<JansabhaAttendee> => {
    const response = await apiClient.post(
      `/api/mla-office/jansabha/${id}/attendees`,
      data,
    );
    return response.data;
  },

  markAttendeePresent: async (
    attendeeId: string,
  ): Promise<JansabhaAttendee> => {
    const response = await apiClient.patch(
      `/api/mla-office/jansabha/attendees/${attendeeId}/present`,
    );
    return response.data;
  },

  removeAttendee: async (attendeeId: string): Promise<void> => {
    await apiClient.delete(`/api/mla-office/jansabha/attendees/${attendeeId}`);
  },

  addDocument: async (id: string, data: any): Promise<JansabhaDocument> => {
    const response = await apiClient.post(
      `/api/mla-office/jansabha/${id}/documents`,
      data,
    );
    return response.data;
  },

  getDocuments: async (id: string): Promise<JansabhaDocument[]> => {
    const response = await apiClient.get(
      `/api/mla-office/jansabha/${id}/documents`,
    );
    return response.data;
  },

  deleteDocument: async (documentId: string): Promise<void> => {
    await apiClient.delete(`/api/mla-office/jansabha/documents/${documentId}`);
  },
};

const visitAPI = {
  getAll: async (params: {
    client_id: string;
    skip?: number;
    limit?: number;
    status?: string;
    visit_type?: string;
    direction?: string;
    person_level?: string;
    office_level?: string;
    search?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<VisitListResponse> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        queryParams.append(key, String(value));
      }
    });
    const response = await apiClient.get(
      `/api/mla-office/visits?${queryParams.toString()}`,
    );
    return response.data;
  },

  getStats: async (client_id: string): Promise<VisitStatsResponse> => {
    const response = await apiClient.get(`/api/mla-office/visits/stats`, {
      params: { client_id },
    });
    return response.data;
  },

  getById: async (id: string, client_id: string): Promise<Visit> => {
    const response = await apiClient.get(`/api/mla-office/visits/${id}`, {
      params: { client_id },
    });
    return response.data;
  },

  create: async (data: any): Promise<Visit> => {
    if (!data.client_id) {
      console.error("❌ client_id is missing from visit data!");
    }
    const response = await apiClient.post("/api/mla-office/visits", data);
    return response.data;
  },

  update: async (id: string, data: any): Promise<Visit> => {
    const response = await apiClient.put(`/api/mla-office/visits/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/mla-office/visits/${id}`);
  },

  updateStatus: async (id: string, status: string): Promise<Visit> => {
    const response = await apiClient.patch(
      `/api/mla-office/visits/${id}/status`,
      { status },
    );
    return response.data;
  },

  updateResolution: async (
    id: string,
    resolution: string,
    status: string,
  ): Promise<Visit> => {
    const response = await apiClient.patch(
      `/api/mla-office/visits/${id}/resolution`,
      { resolution, status },
    );
    return response.data;
  },

  addTeamMember: async (id: string, data: any): Promise<VisitTeamMember> => {
    const response = await apiClient.post(
      `/api/mla-office/visits/${id}/team-members`,
      data,
    );
    return response.data;
  },

  getTeamMembers: async (id: string): Promise<VisitTeamMember[]> => {
    const response = await apiClient.get(
      `/api/mla-office/visits/${id}/team-members`,
    );
    return response.data;
  },

  removeTeamMember: async (memberId: string): Promise<void> => {
    await apiClient.delete(`/api/mla-office/visits/team-members/${memberId}`);
  },

  addAttachment: async (id: string, data: any): Promise<VisitAttachment> => {
    const response = await apiClient.post(
      `/api/mla-office/visits/${id}/attachments`,
      data,
    );
    return response.data;
  },

  getAttachments: async (id: string): Promise<VisitAttachment[]> => {
    const response = await apiClient.get(
      `/api/mla-office/visits/${id}/attachments`,
    );
    return response.data;
  },

  deleteAttachment: async (attachmentId: string): Promise<void> => {
    await apiClient.delete(
      `/api/mla-office/visits/attachments/${attachmentId}`,
    );
  },

  getFrequency: async (
    phone: string,
    client_id: string,
  ): Promise<{ frequency_count: number; is_first_visit: boolean }> => {
    const response = await apiClient.get(
      `/api/mla-office/visits/frequency/${phone}`,
      {
        params: { client_id },
      },
    );
    return response.data;
  },

  bulkUpdateStatus: async (data: {
    visit_ids: string[];
    status: string;
  }): Promise<any> => {
    const response = await apiClient.patch(
      "/api/mla-office/visits/bulk/status",
      data,
    );
    return response.data;
  },
};

const clientRoleAPI = {
  getMyRole: async (): Promise<ClientRoleResponse> => {
    const response = await apiClient.get("/api/client-role/me");
    return response.data;
  },
};

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    in_progress:
      "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    completed:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    cancelled:
      "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    scheduled:
      "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    ongoing:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
    resolved:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    approved:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    low: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    medium:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    urgent: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  };
  return map[status] || map.pending;
};

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: "Pending",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
    scheduled: "Scheduled",
    ongoing: "Ongoing",
    resolved: "Resolved",
    approved: "Approved",
    rejected: "Rejected",
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",
  };
  return map[status] || status;
};

const getVisitTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    CITIZEN_VISITED_MLA: "Citizen → MLA",
    MLA_VISITED_CITIZEN: "MLA → Citizen",
    CITIZEN_VISITED_MINISTER: "Citizen → Minister",
    MINISTER_VISITED_CITIZEN: "Minister → Citizen",
  };
  return map[type] || type;
};

const getPersonLevelLabel = (level: string) => {
  const map: Record<string, string> = {
    MLA: "MLA",
    MP: "MP",
    MINISTER: "Minister",
  };
  return map[level] || level;
};

const getOfficeLevelLabel = (level: string) => {
  const map: Record<string, string> = {
    VIDHAN_SABHA: "Vidhan Sabha",
    LOK_SABHA: "Lok Sabha",
    STATE: "State",
    PARLIAMENT: "Parliament",
  };
  return map[level] || level;
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  try {
    const date = new Date(dateStr);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return "N/A";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatTime = (timeStr?: string) => {
  if (!timeStr) return "";
  try {
    const [hours, minutes] = timeStr.split(":");
    const h = parseInt(hours);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  } catch {
    return timeStr;
  }
};

const calculateAgendaProgress = (items?: JansabhaAgenda[]) => {
  if (!items || items.length === 0) return 0;
  const completed = items.filter((item) => item.status === "completed").length;
  return Math.round((completed / items.length) * 100);
};

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function MLAOfficeManagementPage() {
  const router = useRouter();

  // ============================================================
  // CLIENT ROLE STATE
  // ============================================================
  const [clientRole, setClientRole] = useState<ClientRoleResponse | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);

  // ============================================================
  // ACTIVE TAB STATE
  // ============================================================
  const [activeModule, setActiveModule] = useState<
    "visitors" | "files" | "jansabha" | "visits"
  >("visitors");

  // ============================================================
  // VISITORS STATE
  // ============================================================
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [visitorsTotal, setVisitorsTotal] = useState(0);
  const [visitorsLoading, setVisitorsLoading] = useState(false);
  const [visitorSearch, setVisitorSearch] = useState("");
  const [visitorStatusFilter, setVisitorStatusFilter] = useState<string>("");
  const [visitorPage, setVisitorPage] = useState(1);
  const visitorsPerPage = 10;

  // Visitor Dialog States
  const [isVisitorDialogOpen, setIsVisitorDialogOpen] = useState(false);
  const [isVisitorViewDialogOpen, setIsVisitorViewDialogOpen] = useState(false);
  const [isVisitorDeleteDialogOpen, setIsVisitorDeleteDialogOpen] =
    useState(false);
  const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null);
  const [viewingVisitor, setViewingVisitor] = useState<Visitor | null>(null);
  const [deletingVisitorId, setDeletingVisitorId] = useState<string | null>(
    null,
  );
  const [visitorFormData, setVisitorFormData] = useState<Partial<Visitor>>({});
  const [visitorFormErrors, setVisitorFormErrors] = useState<
    Record<string, string>
  >({});
  const [visitorSubmitting, setVisitorSubmitting] = useState(false);

  // ============================================================
  // FILE TRACKING STATE
  // ============================================================
  const [files, setFiles] = useState<FileTracking[]>([]);
  const [filesTotal, setFilesTotal] = useState(0);
  const [filesLoading, setFilesLoading] = useState(false);
  const [fileSearch, setFileSearch] = useState("");
  const [fileCategoryFilter, setFileCategoryFilter] = useState<string>("");
  const [fileArchiveFilter, setFileArchiveFilter] = useState<boolean>(false);
  const [filePage, setFilePage] = useState(1);
  const filesPerPage = 10;

  // File Dialog States
  const [isFileDialogOpen, setIsFileDialogOpen] = useState(false);
  const [isFileViewDialogOpen, setIsFileViewDialogOpen] = useState(false);
  const [isFileDeleteDialogOpen, setIsFileDeleteDialogOpen] = useState(false);
  const [isFileVersionDialogOpen, setIsFileVersionDialogOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<FileTracking | null>(null);
  const [viewingFile, setViewingFile] = useState<FileTracking | null>(null);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);
  const [fileVersions, setFileVersions] = useState<FileTrackingVersion[]>([]);
  const [fileFormData, setFileFormData] = useState<Partial<FileTracking>>({});
  const [fileFormErrors, setFileFormErrors] = useState<Record<string, string>>(
    {},
  );
  const [fileSubmitting, setFileSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedVersionFile, setSelectedVersionFile] = useState<File | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const versionFileInputRef = useRef<HTMLInputElement>(null);

  // ============================================================
  // JAN SABHA STATE
  // ============================================================
  const [jansabhas, setJansabhas] = useState<Jansabha[]>([]);
  const [jansabhasTotal, setJansabhasTotal] = useState(0);
  const [jansabhasLoading, setJansabhasLoading] = useState(false);
  const [jansabhaSearch, setJansabhaSearch] = useState("");
  const [jansabhaStatusFilter, setJansabhaStatusFilter] = useState<string>("");
  const [jansabhaPage, setJansabhaPage] = useState(1);
  const jansabhasPerPage = 10;

  // Jan Sabha Stats
  const [jansabhaStats, setJansabhaStats] = useState({
    total_meetings: 0,
    upcoming: 0,
    completed: 0,
    total_attendees: 0,
    registration_rate: 0,
  });

  // Jan Sabha Dialog States
  const [isJansabhaDialogOpen, setIsJansabhaDialogOpen] = useState(false);
  const [isJansabhaViewDialogOpen, setIsJansabhaViewDialogOpen] =
    useState(false);
  const [isJansabhaDeleteDialogOpen, setIsJansabhaDeleteDialogOpen] =
    useState(false);
  const [isAgendaDialogOpen, setIsAgendaDialogOpen] = useState(false);
  const [isMinutesDialogOpen, setIsMinutesDialogOpen] = useState(false);
  const [editingJansabha, setEditingJansabha] = useState<Jansabha | null>(null);
  const [viewingJansabha, setViewingJansabha] = useState<Jansabha | null>(null);
  const [deletingJansabhaId, setDeletingJansabhaId] = useState<string | null>(
    null,
  );
  const [editingAgendaItem, setEditingAgendaItem] =
    useState<JansabhaAgenda | null>(null);
  const [jansabhaFormData, setJansabhaFormData] = useState<Partial<Jansabha>>(
    {},
  );
  const [jansabhaFormErrors, setJansabhaFormErrors] = useState<
    Record<string, string>
  >({});
  const [jansabhaSubmitting, setJansabhaSubmitting] = useState(false);

  // ============================================================
  // VISITS STATE
  // ============================================================
  const [visits, setVisits] = useState<Visit[]>([]);
  const [visitsTotal, setVisitsTotal] = useState(0);
  const [visitsStats, setVisitsStats] = useState<VisitStatsResponse | null>(
    null,
  );
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [visitSearch, setVisitSearch] = useState("");
  const [visitStatusFilter, setVisitStatusFilter] = useState<string>("");
  const [visitTypeFilter, setVisitTypeFilter] = useState<string>("");
  const [visitDirectionFilter, setVisitDirectionFilter] = useState<string>("");
  const [visitPage, setVisitPage] = useState(1);
  const visitsPerPage = 10;

  // Visit Dialog States
  const [isVisitDialogOpen, setIsVisitDialogOpen] = useState(false);
  const [isVisitViewDialogOpen, setIsVisitViewDialogOpen] = useState(false);
  const [isVisitDeleteDialogOpen, setIsVisitDeleteDialogOpen] = useState(false);
  const [isVisitResolutionDialogOpen, setIsVisitResolutionDialogOpen] =
    useState(false);
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  const [viewingVisit, setViewingVisit] = useState<Visit | null>(null);
  const [deletingVisitId, setDeletingVisitId] = useState<string | null>(null);
  const [visitFormData, setVisitFormData] = useState<Partial<Visit>>({});
  const [visitFormErrors, setVisitFormErrors] = useState<
    Record<string, string>
  >({});
  const [visitSubmitting, setVisitSubmitting] = useState(false);

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchClientRole = async () => {
    try {
      setLoadingRole(true);
      const role = await clientRoleAPI.getMyRole();
      setClientRole(role);
      console.log("📋 Client role loaded:", role);
    } catch (error: any) {
      console.error("Error fetching client role:", error);
      if (error.response?.status === 401) {
        router.push("/login");
        return;
      }
    } finally {
      setLoadingRole(false);
    }
  };

  const fetchVisitors = useCallback(async () => {
    if (!clientRole?.client_id) return;
    try {
      setVisitorsLoading(true);
      const response = await visitorAPI.getAll({
        client_id: clientRole.client_id,
        skip: (visitorPage - 1) * visitorsPerPage,
        limit: visitorsPerPage,
        status: visitorStatusFilter || undefined,
        search: visitorSearch || undefined,
      });
      setVisitors(response.items);
      setVisitorsTotal(response.total);
    } catch (error) {
      console.error("Error fetching visitors:", error);
    } finally {
      setVisitorsLoading(false);
    }
  }, [clientRole, visitorPage, visitorStatusFilter, visitorSearch]);

  const fetchFiles = useCallback(async () => {
    if (!clientRole?.client_id) return;
    try {
      setFilesLoading(true);
      const response = await fileTrackingAPI.getAll({
        client_id: clientRole.client_id,
        skip: (filePage - 1) * filesPerPage,
        limit: filesPerPage,
        category: fileCategoryFilter || undefined,
        search: fileSearch || undefined,
        is_archived: fileArchiveFilter || undefined,
      });
      setFiles(response.items);
      setFilesTotal(response.total);
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setFilesLoading(false);
    }
  }, [clientRole, filePage, fileCategoryFilter, fileSearch, fileArchiveFilter]);

  const fetchJansabhas = useCallback(async () => {
    if (!clientRole?.client_id) return;
    try {
      setJansabhasLoading(true);
      const response = await jansabhaAPI.getAll({
        client_id: clientRole.client_id,
        skip: (jansabhaPage - 1) * jansabhasPerPage,
        limit: jansabhasPerPage,
        status: jansabhaStatusFilter || undefined,
        search: jansabhaSearch || undefined,
      });
      setJansabhas(response.items);
      setJansabhasTotal(response.total);
      calculateJansabhaStats(response.items);
    } catch (error) {
      console.error("Error fetching jansabhas:", error);
    } finally {
      setJansabhasLoading(false);
    }
  }, [clientRole, jansabhaPage, jansabhaStatusFilter, jansabhaSearch]);

  const fetchVisits = useCallback(async () => {
    if (!clientRole?.client_id) return;
    try {
      setVisitsLoading(true);
      const [visitsResponse, statsResponse] = await Promise.all([
        visitAPI.getAll({
          client_id: clientRole.client_id,
          skip: (visitPage - 1) * visitsPerPage,
          limit: visitsPerPage,
          status: visitStatusFilter || undefined,
          visit_type: visitTypeFilter || undefined,
          direction: visitDirectionFilter || undefined,
          search: visitSearch || undefined,
        }),
        visitAPI.getStats(clientRole.client_id),
      ]);
      setVisits(visitsResponse.items);
      setVisitsTotal(visitsResponse.total);
      setVisitsStats(statsResponse);
    } catch (error) {
      console.error("Error fetching visits:", error);
    } finally {
      setVisitsLoading(false);
    }
  }, [
    clientRole,
    visitPage,
    visitStatusFilter,
    visitTypeFilter,
    visitDirectionFilter,
    visitSearch,
  ]);

  // ============================================================
  // EFFECTS
  // ============================================================

  useEffect(() => {
    fetchClientRole();
  }, []);

  useEffect(() => {
    if (activeModule === "visitors") fetchVisitors();
  }, [fetchVisitors, activeModule]);

  useEffect(() => {
    if (activeModule === "files") fetchFiles();
  }, [fetchFiles, activeModule]);

  useEffect(() => {
    if (activeModule === "jansabha") fetchJansabhas();
  }, [fetchJansabhas, activeModule]);

  useEffect(() => {
    if (activeModule === "visits") fetchVisits();
  }, [fetchVisits, activeModule]);

  // ============================================================
  // VISITOR HANDLERS
  // ============================================================

  const openVisitorDialog = (visitor?: Visitor) => {
    if (visitor) {
      setEditingVisitor(visitor);
      setVisitorFormData(visitor);
    } else {
      setEditingVisitor(null);
      setVisitorFormData({
        client_id: clientRole?.client_id || "",
        status: "pending",
      });
    }
    setVisitorFormErrors({});
    setIsVisitorDialogOpen(true);
  };

  const closeVisitorDialog = () => {
    setIsVisitorDialogOpen(false);
    setEditingVisitor(null);
    setVisitorFormData({});
    setVisitorFormErrors({});
  };

  const validateVisitorForm = () => {
    const errors: Record<string, string> = {};
    if (!visitorFormData.full_name?.trim())
      errors.full_name = "Full name is required";
    if (!visitorFormData.phone?.trim())
      errors.phone = "Phone number is required";
    if (
      visitorFormData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorFormData.email)
    ) {
      errors.email = "Invalid email format";
    }
    setVisitorFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleVisitorSubmit = async () => {
    if (!validateVisitorForm()) return;
    try {
      setVisitorSubmitting(true);
      const data = { ...visitorFormData, client_id: clientRole?.client_id };
      if (editingVisitor) {
        await visitorAPI.update(editingVisitor.id, data);
      } else {
        await visitorAPI.create(data);
      }
      await fetchVisitors();
      closeVisitorDialog();
    } catch (error) {
      console.error("Error saving visitor:", error);
      alert("Failed to save visitor. Please try again.");
    } finally {
      setVisitorSubmitting(false);
    }
  };

  const handleVisitorDelete = async () => {
    if (!deletingVisitorId) return;
    try {
      await visitorAPI.delete(deletingVisitorId);
      await fetchVisitors();
      setIsVisitorDeleteDialogOpen(false);
      setDeletingVisitorId(null);
    } catch (error) {
      console.error("Error deleting visitor:", error);
      alert("Failed to delete visitor. Please try again.");
    }
  };

  const handleVisitorCheckIn = async (visitorId: string) => {
    try {
      await visitorAPI.checkIn(visitorId, {});
      await fetchVisitors();
    } catch (error) {
      console.error("Error checking in visitor:", error);
      alert("Failed to check in visitor. Please try again.");
    }
  };

  const handleVisitorCheckOut = async (visitorId: string) => {
    try {
      await visitorAPI.checkOut(visitorId);
      await fetchVisitors();
    } catch (error) {
      console.error("Error checking out visitor:", error);
      alert("Failed to check out visitor. Please try again.");
    }
  };

  // ============================================================
  // FILE HANDLERS - Updated for multipart/form-data
  // ============================================================

  const openFileDialog = (file?: FileTracking) => {
    if (file) {
      setEditingFile(file);
      setFileFormData(file);
      setSelectedFile(null);
    } else {
      setEditingFile(null);
      setFileFormData({
        client_id: clientRole?.client_id || "",
        version: 1,
        is_archived: false,
        is_active: true,
      });
      setSelectedFile(null);
    }
    setFileFormErrors({});
    setIsFileDialogOpen(true);
  };

  const closeFileDialog = () => {
    setIsFileDialogOpen(false);
    setEditingFile(null);
    setFileFormData({});
    setFileFormErrors({});
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validateFileForm = () => {
    const errors: Record<string, string> = {};
    if (!fileFormData.file_name?.trim())
      errors.file_name = "File name is required";
    if (!editingFile && !selectedFile)
      errors.file = "Please select a file to upload";
    setFileFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFileSubmit = async () => {
    if (!validateFileForm()) return;
    try {
      setFileSubmitting(true);

      const formData = new FormData();

      // Add file
      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      // Add form fields
      if (fileFormData.file_name) {
        formData.append("file_name", fileFormData.file_name);
      }
      if (fileFormData.file_description) {
        formData.append("file_description", fileFormData.file_description);
      }
      if (fileFormData.file_type) {
        formData.append("file_type", fileFormData.file_type);
      }
      if (fileFormData.category) {
        formData.append("category", fileFormData.category);
      }
      if (fileFormData.sub_category) {
        formData.append("sub_category", fileFormData.sub_category);
      }
      if (fileFormData.tags && fileFormData.tags.length > 0) {
        formData.append("tags", fileFormData.tags.join(", "));
      }

      if (editingFile) {
        await fileTrackingAPI.update(editingFile.id, formData);
      } else {
        await fileTrackingAPI.create(formData);
      }
      await fetchFiles();
      closeFileDialog();
    } catch (error) {
      console.error("Error saving file:", error);
      alert("Failed to save file. Please try again.");
    } finally {
      setFileSubmitting(false);
    }
  };

  const handleFileDelete = async () => {
    if (!deletingFileId) return;
    try {
      await fileTrackingAPI.delete(deletingFileId);
      await fetchFiles();
      setIsFileDeleteDialogOpen(false);
      setDeletingFileId(null);
    } catch (error) {
      console.error("Error deleting file:", error);
      alert("Failed to delete file. Please try again.");
    }
  };

  const handleFileArchive = async (fileId: string) => {
    try {
      await fileTrackingAPI.archive(fileId);
      await fetchFiles();
    } catch (error) {
      console.error("Error archiving file:", error);
      alert("Failed to archive file. Please try again.");
    }
  };

  const handleFileUnarchive = async (fileId: string) => {
    try {
      await fileTrackingAPI.unarchive(fileId);
      await fetchFiles();
    } catch (error) {
      console.error("Error unarchiving file:", error);
      alert("Failed to unarchive file. Please try again.");
    }
  };

  const viewFileVersions = async (fileId: string) => {
    try {
      const versions = await fileTrackingAPI.getVersions(fileId);
      setFileVersions(versions);
      setIsFileVersionDialogOpen(true);
    } catch (error) {
      console.error("Error fetching file versions:", error);
      alert("Failed to fetch file versions. Please try again.");
    }
  };

  const handleVersionSubmit = async () => {
    if (!viewingFile || !selectedVersionFile) {
      alert("Please select a file to upload as a new version.");
      return;
    }

    try {
      setFileSubmitting(true);
      const formData = new FormData();
      formData.append("file", selectedVersionFile);

      // Add notes if available
      const notes = prompt("Enter version notes (optional):");
      if (notes !== null) {
        formData.append("notes", notes);
      }

      await fileTrackingAPI.createVersion(viewingFile.id, formData);
      setIsFileVersionDialogOpen(false);
      setSelectedVersionFile(null);
      if (versionFileInputRef.current) {
        versionFileInputRef.current.value = "";
      }
      await fetchFiles();
      alert("New version uploaded successfully!");
    } catch (error) {
      console.error("Error creating version:", error);
      alert("Failed to create new version. Please try again.");
    } finally {
      setFileSubmitting(false);
    }
  };

  // ============================================================
  // JAN SABHA HANDLERS
  // ============================================================

  const calculateJansabhaStats = useCallback((items: Jansabha[]) => {
    let total_meetings = items.length;
    let upcoming = 0;
    let completed = 0;
    let total_attendees = 0;
    let total_expected = 0;

    items.forEach((item) => {
      if (item.status === "completed") completed++;
      if (item.status === "scheduled" || item.status === "ongoing") upcoming++;
      total_attendees += item.registered_attendees || 0;
      total_expected += item.expected_attendees || 0;
    });

    const registration_rate =
      total_expected > 0
        ? Math.round((total_attendees / total_expected) * 100)
        : 0;

    setJansabhaStats({
      total_meetings,
      upcoming,
      completed,
      total_attendees,
      registration_rate,
    });
  }, []);

  const openJansabhaDialog = (jansabha?: Jansabha) => {
    if (jansabha) {
      setEditingJansabha(jansabha);
      setJansabhaFormData(jansabha);
    } else {
      setEditingJansabha(null);
      setJansabhaFormData({
        client_id: clientRole?.client_id || "",
        status: "scheduled",
        registered_attendees: 0,
        key_highlights: [],
        agenda_items: [],
      });
    }
    setJansabhaFormErrors({});
    setIsJansabhaDialogOpen(true);
  };

  const closeJansabhaDialog = () => {
    setIsJansabhaDialogOpen(false);
    setEditingJansabha(null);
    setJansabhaFormData({});
    setJansabhaFormErrors({});
  };

  const openJansabhaViewDialog = (jansabha: Jansabha) => {
    setViewingJansabha(jansabha);
    setIsJansabhaViewDialogOpen(true);
  };

  const openAgendaDialog = (jansabha: Jansabha) => {
    setViewingJansabha(jansabha);
    setIsAgendaDialogOpen(true);
  };

  const openMinutesDialog = (agendaItem: JansabhaAgenda) => {
    setEditingAgendaItem(agendaItem);
    setIsMinutesDialogOpen(true);
  };

  const validateJansabhaForm = () => {
    const errors: Record<string, string> = {};
    if (!jansabhaFormData.title?.trim()) errors.title = "Title is required";
    if (!jansabhaFormData.meeting_date)
      errors.meeting_date = "Meeting date is required";
    if (!jansabhaFormData.venue?.trim()) errors.venue = "Venue is required";
    setJansabhaFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleJansabhaSubmit = async () => {
    if (!validateJansabhaForm()) return;
    try {
      setJansabhaSubmitting(true);
      const data = { ...jansabhaFormData, client_id: clientRole?.client_id };
      if (editingJansabha) {
        await jansabhaAPI.update(editingJansabha.id, data);
      } else {
        await jansabhaAPI.create(data);
      }
      await fetchJansabhas();
      closeJansabhaDialog();
    } catch (error) {
      console.error("Error saving jansabha:", error);
      alert("Failed to save Jan Sabha. Please try again.");
    } finally {
      setJansabhaSubmitting(false);
    }
  };

  const handleJansabhaDelete = async () => {
    if (!deletingJansabhaId) return;
    try {
      await jansabhaAPI.delete(deletingJansabhaId);
      await fetchJansabhas();
      setIsJansabhaDeleteDialogOpen(false);
      setDeletingJansabhaId(null);
    } catch (error) {
      console.error("Error deleting jansabha:", error);
      alert("Failed to delete Jan Sabha. Please try again.");
    }
  };

  const handleUpdateMinutes = async () => {
    if (!editingAgendaItem || !editingAgendaItem.id) return;
    try {
      await jansabhaAPI.updateAgendaMinutes(
        editingAgendaItem.id,
        editingAgendaItem.minutes || "",
      );
      await fetchJansabhas();
      setIsMinutesDialogOpen(false);
      setEditingAgendaItem(null);
    } catch (error) {
      console.error("Error updating minutes:", error);
      alert("Failed to update minutes. Please try again.");
    }
  };

  const handleMarkAgendaComplete = async (agendaId: string) => {
    try {
      await jansabhaAPI.updateAgendaMinutes(agendaId, "Completed");
      await fetchJansabhas();
    } catch (error) {
      console.error("Error marking agenda complete:", error);
      alert("Failed to mark agenda complete. Please try again.");
    }
  };

  // ============================================================
  // VISIT HANDLERS
  // ============================================================

  const openVisitDialog = (visit?: Visit) => {
    if (visit) {
      setEditingVisit(visit);
      setVisitFormData(visit);
    } else {
      setEditingVisit(null);
      setVisitFormData({
        client_id: clientRole?.client_id || "",
        status: "scheduled",
        direction: "incoming",
      });
    }
    setVisitFormErrors({});
    setIsVisitDialogOpen(true);
  };

  const closeVisitDialog = () => {
    setIsVisitDialogOpen(false);
    setEditingVisit(null);
    setVisitFormData({});
    setVisitFormErrors({});
  };

  const validateVisitForm = () => {
    const errors: Record<string, string> = {};
    if (!visitFormData.visit_type) errors.visit_type = "Visit type is required";
    if (!visitFormData.direction) errors.direction = "Direction is required";
    if (!visitFormData.person_level)
      errors.person_level = "Person level is required";
    if (!visitFormData.office_level)
      errors.office_level = "Office level is required";
    if (!visitFormData.visit_date) errors.visit_date = "Visit date is required";
    if (!visitFormData.location?.trim())
      errors.location = "Location is required";
    if (!visitFormData.mla_name?.trim())
      errors.mla_name = "MLA/Minister name is required";
    if (!visitFormData.purpose?.trim()) errors.purpose = "Purpose is required";
    setVisitFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleVisitSubmit = async () => {
    if (!validateVisitForm()) return;
    try {
      setVisitSubmitting(true);

      // Create a copy of the form data
      const data = { ...visitFormData };

      // Remove fields that shouldn't be sent to the API
      delete data.id;
      delete data.created_at;
      delete data.updated_at;
      delete data.created_by;
      delete data.updated_by;
      delete data.is_active;
      delete data.attachments;
      delete data.team_members;
      delete data.visitor_frequency_count;
      delete data.is_first_visit;

      // Set client_id
      data.client_id = clientRole?.client_id;

      // Create clean data by filtering out undefined/null/empty values
      const cleanData: any = Object.fromEntries(
        Object.entries(data).filter(
          ([_, value]) => value !== undefined && value !== null && value !== "",
        ),
      );

      // Explicitly set required fields with fallback values - using 'as' to cast to the correct type
      cleanData.visit_type = (visitFormData.visit_type ||
        "CITIZEN_VISITED_MLA") as
        | "CITIZEN_VISITED_MLA"
        | "MLA_VISITED_CITIZEN"
        | "CITIZEN_VISITED_MINISTER"
        | "MINISTER_VISITED_CITIZEN";
      cleanData.direction = (visitFormData.direction || "incoming") as
        | "incoming"
        | "outgoing";
      cleanData.person_level = (visitFormData.person_level || "MLA") as
        | "MLA"
        | "MP"
        | "MINISTER";
      cleanData.office_level = (visitFormData.office_level ||
        "VIDHAN_SABHA") as
        | "VIDHAN_SABHA"
        | "LOK_SABHA"
        | "STATE"
        | "PARLIAMENT";
      cleanData.visit_date =
        visitFormData.visit_date || new Date().toISOString().split("T")[0];
      cleanData.location = visitFormData.location || "Not specified";
      cleanData.mla_name = visitFormData.mla_name || "Not specified";
      cleanData.purpose = visitFormData.purpose || "Not specified";
      cleanData.client_id = clientRole?.client_id || "";
      cleanData.status = (visitFormData.status || "scheduled") as
        | "scheduled"
        | "pending"
        | "in_progress"
        | "resolved"
        | "approved"
        | "rejected"
        | "completed";

      console.log("📤 Sending visit data with client_id:", cleanData);

      if (editingVisit) {
        await visitAPI.update(editingVisit.id, cleanData);
      } else {
        await visitAPI.create(cleanData);
      }
      await fetchVisits();
      closeVisitDialog();
    } catch (error) {
      console.error("Error saving visit:", error);
      alert("Failed to save visit. Please try again.");
    } finally {
      setVisitSubmitting(false);
    }
  };

  const handleVisitDelete = async () => {
    if (!deletingVisitId) return;
    try {
      await visitAPI.delete(deletingVisitId);
      await fetchVisits();
      setIsVisitDeleteDialogOpen(false);
      setDeletingVisitId(null);
    } catch (error) {
      console.error("Error deleting visit:", error);
      alert("Failed to delete visit. Please try again.");
    }
  };

  const handleVisitStatusUpdate = async (visitId: string, status: string) => {
    try {
      await visitAPI.updateStatus(visitId, status);
      await fetchVisits();
    } catch (error) {
      console.error("Error updating visit status:", error);
      alert("Failed to update visit status. Please try again.");
    }
  };

  const handleVisitResolution = async (
    visitId: string,
    resolution: string,
    status: string,
  ) => {
    try {
      await visitAPI.updateResolution(visitId, resolution, status);
      await fetchVisits();
      setIsVisitResolutionDialogOpen(false);
    } catch (error) {
      console.error("Error updating visit resolution:", error);
      alert("Failed to update visit resolution. Please try again.");
    }
  };

  // ============================================================
  // RENDER FUNCTIONS
  // ============================================================

  const renderStatusBadge = (status: string) => {
    const colorClass = getStatusColor(status);
    const label = getStatusLabel(status);
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}
      >
        {label}
      </span>
    );
  };

  const renderPriorityBadge = (priority: string) => {
    const colorClass = getStatusColor(priority);
    const label = getStatusLabel(priority);
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}
      >
        {label}
      </span>
    );
  };

  // ============================================================
  // RENDER VISITORS TABLE
  // ============================================================

  const renderVisitorsTable = () => {
    if (visitorsLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      );
    }

    if (visitors.length === 0) {
      return (
        <div className="text-center py-8 text-slate-500">
          <Users className="h-12 w-12 mx-auto mb-3 text-slate-300" />
          <p>No visitors found</p>
          <p className="text-sm text-slate-400">
            Click "Register Visitor" to add one
          </p>
        </div>
      );
    }

    return (
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Village</TableHead>
              <TableHead>Visit Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visitors.map((visitor) => (
              <TableRow key={visitor.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{visitor.full_name}</div>
                    {visitor.email && (
                      <div className="text-xs text-slate-500">
                        {visitor.email}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Phone className="h-3 w-3 text-slate-400" />
                    <span>{visitor.phone}</span>
                  </div>
                </TableCell>
                <TableCell>{visitor.village || "N/A"}</TableCell>
                <TableCell>
                  {visitor.visit_date ? formatDate(visitor.visit_date) : "N/A"}
                  {visitor.visit_time && (
                    <div className="text-xs text-slate-500">
                      {visitor.visit_time}
                    </div>
                  )}
                </TableCell>
                <TableCell>{renderStatusBadge(visitor.status)}</TableCell>
                <TableCell>
                  {visitor.check_ins && visitor.check_ins.length > 0 ? (
                    <div>
                      {visitor.check_ins[visitor.check_ins.length - 1]
                        .check_out_time ? (
                        <span className="text-green-600 text-sm">
                          Checked Out
                        </span>
                      ) : (
                        <span className="text-blue-600 text-sm">
                          Checked In
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-sm">
                      Not checked in
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {visitor.status !== "completed" &&
                      visitor.status !== "cancelled" && (
                        <>
                          {!visitor.check_ins ||
                          visitor.check_ins.length === 0 ||
                          visitor.check_ins[visitor.check_ins.length - 1]
                            .check_out_time ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() => handleVisitorCheckIn(visitor.id)}
                            >
                              <UserCheck className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                              onClick={() => handleVisitorCheckOut(visitor.id)}
                            >
                              <UserX className="h-4 w-4" />
                            </Button>
                          )}
                        </>
                      )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      onClick={() => {
                        setViewingVisitor(visitor);
                        setIsVisitorViewDialogOpen(true);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      onClick={() => openVisitorDialog(visitor)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => {
                        setDeletingVisitorId(visitor.id);
                        setIsVisitorDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  // ============================================================
  // RENDER FILES TABLE
  // ============================================================

  const renderFilesTable = () => {
    if (filesLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      );
    }

    if (files.length === 0) {
      return (
        <div className="text-center py-8 text-slate-500">
          <File className="h-12 w-12 mx-auto mb-3 text-slate-300" />
          <p>No files found</p>
          <p className="text-sm text-slate-400">
            Click "Add File" to upload one
          </p>
        </div>
      );
    }

    return (
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>File Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((file) => (
              <TableRow key={file.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{file.file_name}</div>
                    {file.file_description && (
                      <div className="text-xs text-slate-500 truncate max-w-[200px]">
                        {file.file_description}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {file.category ? (
                    <Badge variant="outline">{file.category}</Badge>
                  ) : (
                    <span className="text-slate-400 text-sm">N/A</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {file.file_type || "Unknown"}
                  </Badge>
                </TableCell>
                <TableCell>{formatFileSize(file.file_size)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <span>v{file.version}</span>
                    {file.versions && file.versions.length > 0 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => viewFileVersions(file.id)}
                      >
                        <Clock className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {file.is_archived ? (
                    <Badge
                      variant="secondary"
                      className="bg-slate-200 dark:bg-slate-700"
                    >
                      Archived
                    </Badge>
                  ) : (
                    <Badge
                      variant="default"
                      className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                    >
                      Active
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {file.is_archived ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleFileUnarchive(file.id)}
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                        onClick={() => handleFileArchive(file.id)}
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      onClick={() => {
                        setViewingFile(file);
                        setIsFileViewDialogOpen(true);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      onClick={() => openFileDialog(file)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => {
                        setDeletingFileId(file.id);
                        setIsFileDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  // ============================================================
  // RENDER JAN SABHA STATS CARDS
  // ============================================================

  const renderJansabhaStatsCards = () => {
    return (
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Meetings</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {jansabhaStats.total_meetings}
                </p>
              </div>
              <CalendarDays className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Upcoming</p>
                <p className="text-2xl font-bold text-purple-600">
                  {jansabhaStats.upcoming}
                </p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {jansabhaStats.completed}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Attendees</p>
                <p className="text-2xl font-bold text-orange-600">
                  {jansabhaStats.total_attendees}
                </p>
              </div>
              <Users className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Registration Rate</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {jansabhaStats.registration_rate}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // ============================================================
  // RENDER JAN SABHA CARDS
  // ============================================================

  const renderJansabhasCards = () => {
    if (jansabhasLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      );
    }

    if (jansabhas.length === 0) {
      return (
        <div className="text-center py-8 text-slate-500">
          <Calendar className="h-12 w-12 mx-auto mb-3 text-slate-300" />
          <p>No Jan Sabhas found</p>
          <p className="text-sm text-slate-400">
            Click "Schedule Jan Sabha" to create one
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jansabhas.map((jansabha) => (
          <Card key={jansabha.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {jansabha.title}
                    </h3>
                    {renderStatusBadge(jansabha.status)}
                  </div>
                  <p className="text-sm text-slate-500 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(jansabha.meeting_date)}
                    {jansabha.start_time && (
                      <span className="ml-2">
                        at {formatTime(jansabha.start_time)}
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" />
                    {jansabha.venue}
                  </p>
                  {jansabha.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">
                      {jansabha.description}
                    </p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => openJansabhaViewDialog(jansabha)}
                    >
                      <Eye className="h-4 w-4 mr-2" /> View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => openAgendaDialog(jansabha)}
                    >
                      <FileText className="h-4 w-4 mr-2" /> Manage Agenda
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => openJansabhaDialog(jansabha)}
                    >
                      <Pencil className="h-4 w-4 mr-2" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() => {
                        setDeletingJansabhaId(jansabha.id);
                        setIsJansabhaDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Agenda Progress */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Agenda Progress</span>
                  <span className="font-medium">
                    {calculateAgendaProgress(jansabha.agenda_items)}%
                  </span>
                </div>
                <Progress
                  value={calculateAgendaProgress(jansabha.agenda_items)}
                  className="h-2 mt-1"
                />
              </div>

              {/* Agenda Preview */}
              {jansabha.agenda_items && jansabha.agenda_items.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {jansabha.agenda_items.slice(0, 4).map((item) => (
                    <Badge key={item.id} variant="outline" className="text-xs">
                      {item.title}
                    </Badge>
                  ))}
                  {jansabha.agenda_items.length > 4 && (
                    <Badge variant="secondary" className="text-xs">
                      +{jansabha.agenda_items.length - 4} more
                    </Badge>
                  )}
                </div>
              )}

              {/* Attendee Stats */}
              <div className="mt-3 flex items-center gap-4 text-sm text-slate-500">
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  <span>{jansabha.registered_attendees || 0}</span>
                  {jansabha.expected_attendees && (
                    <span className="text-slate-400">
                      / {jansabha.expected_attendees}
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  // ============================================================
  // RENDER AGENDA DIALOG
  // ============================================================

  const renderAgendaDialog = () => {
    if (!viewingJansabha) return null;

    const agendaItems = viewingJansabha.agenda_items || [];
    const completed = agendaItems.filter(
      (item) => item.status === "completed",
    ).length;
    const total = agendaItems.length;

    return (
      <Dialog open={isAgendaDialogOpen} onOpenChange={setIsAgendaDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {viewingJansabha.title}
            </DialogTitle>
            <DialogDescription>
              Agenda Progress:{" "}
              {total > 0 ? Math.round((completed / total) * 100) : 0}% (
              {completed} completed, {total - completed} pending)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {agendaItems.length === 0 ? (
              <p className="text-center text-slate-500 py-4">
                No agenda items found
              </p>
            ) : (
              agendaItems.map((item) => (
                <div key={item.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{item.title}</span>
                        {renderStatusBadge(item.status)}
                        {renderPriorityBadge(item.priority)}
                      </div>
                      {item.description && (
                        <p className="text-sm text-slate-500 mt-1">
                          {item.description}
                        </p>
                      )}
                      {item.start_time && item.end_time && (
                        <p className="text-xs text-slate-400 mt-1">
                          {formatTime(item.start_time)} -{" "}
                          {formatTime(item.end_time)}
                          {item.duration && ` (${item.duration})`}
                        </p>
                      )}
                      {item.minutes && (
                        <div className="mt-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-md">
                          <p className="text-sm">
                            <span className="font-medium text-slate-500">
                              Minutes:{" "}
                            </span>
                            {item.minutes}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      {item.status !== "completed" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-green-600"
                          onClick={() => handleMarkAgendaComplete(item.id)}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Complete
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2"
                        onClick={() => openMinutesDialog(item)}
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        Edit Minutes
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAgendaDialogOpen(false)}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                setIsAgendaDialogOpen(false);
                openJansabhaDialog(viewingJansabha);
              }}
            >
              <Pencil className="h-4 w-4 mr-2" />
              Edit Agenda
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // ============================================================
  // RENDER MINUTES DIALOG
  // ============================================================

  const renderMinutesDialog = () => {
    return (
      <Dialog open={isMinutesDialogOpen} onOpenChange={setIsMinutesDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Minutes</DialogTitle>
            <DialogDescription>{editingAgendaItem?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="minutes">Minutes</Label>
              <Textarea
                id="minutes"
                value={editingAgendaItem?.minutes || ""}
                onChange={(e) =>
                  setEditingAgendaItem({
                    ...editingAgendaItem!,
                    minutes: e.target.value,
                  })
                }
                rows={6}
                placeholder="Enter detailed minutes for this agenda item..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsMinutesDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleUpdateMinutes}>
              <Check className="h-4 w-4 mr-2" />
              Save Minutes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // ============================================================
  // RENDER VISITS TABLE
  // ============================================================

  const renderVisitsTable = () => {
    if (visitsLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      );
    }

    if (visits.length === 0) {
      return (
        <div className="text-center py-8 text-slate-500">
          <Briefcase className="h-12 w-12 mx-auto mb-3 text-slate-300" />
          <p>No visits found</p>
          <p className="text-sm text-slate-400">
            Click "Create Visit" to add one
          </p>
        </div>
      );
    }

    return (
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>MLA/Minister</TableHead>
              <TableHead>Visitor</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visits.map((visit) => (
              <TableRow key={visit.id}>
                <TableCell>
                  <div>
                    <Badge variant="outline" className="text-xs">
                      {getVisitTypeLabel(visit.visit_type)}
                    </Badge>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {visit.direction === "incoming"
                        ? "← Incoming"
                        : "→ Outgoing"}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{visit.mla_name}</div>
                    <div className="text-xs text-slate-500">
                      {getPersonLevelLabel(visit.person_level)}
                      {visit.mla_constituency && ` • ${visit.mla_constituency}`}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {visit.visitor_name ? (
                    <div>
                      <div>{visit.visitor_name}</div>
                      {visit.visitor_phone && (
                        <div className="text-xs text-slate-500">
                          {visit.visitor_phone}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-sm">N/A</span>
                  )}
                </TableCell>
                <TableCell>
                  {formatDate(visit.visit_date)}
                  {visit.visit_time && (
                    <div className="text-xs text-slate-500">
                      {visit.visit_time}
                    </div>
                  )}
                </TableCell>
                <TableCell>{visit.location}</TableCell>
                <TableCell>{renderStatusBadge(visit.status)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {visit.status === "in_progress" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                        onClick={() => {
                          setEditingVisit(visit);
                          setIsVisitResolutionDialogOpen(true);
                        }}
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setViewingVisit(visit);
                            setIsVisitViewDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4 mr-2" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => openVisitDialog(visit)}
                        >
                          <Pencil className="h-4 w-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {visit.status !== "completed" &&
                          visit.status !== "rejected" && (
                            <>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleVisitStatusUpdate(
                                    visit.id,
                                    "in_progress",
                                  )
                                }
                              >
                                <ClockIcon className="h-4 w-4 mr-2" /> Mark In
                                Progress
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleVisitStatusUpdate(visit.id, "resolved")
                                }
                              >
                                <CheckCircle className="h-4 w-4 mr-2" /> Mark
                                Resolved
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleVisitStatusUpdate(visit.id, "approved")
                                }
                              >
                                <Check className="h-4 w-4 mr-2" /> Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleVisitStatusUpdate(visit.id, "rejected")
                                }
                              >
                                <XCircle className="h-4 w-4 mr-2" /> Reject
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => {
                            setDeletingVisitId(visit.id);
                            setIsVisitDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  // ============================================================
  // RENDER STATS CARDS
  // ============================================================

  const renderStatsCards = () => {
    if (!visitsStats) return null;

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Total</p>
            <p className="text-2xl font-bold">{visitsStats.total_visits}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">
              {visitsStats.pending}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">In Progress</p>
            <p className="text-2xl font-bold text-blue-600">
              {visitsStats.in_progress}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="text-2xl font-bold text-green-600">
              {visitsStats.completed}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Incoming</p>
            <p className="text-2xl font-bold text-purple-600">
              {visitsStats.incoming}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-500">Outgoing</p>
            <p className="text-2xl font-bold text-orange-600">
              {visitsStats.outgoing}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  };

  // ============================================================
  // MAIN RENDER
  // ============================================================

  if (loadingRole) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-3 text-slate-500">Loading user profile...</span>
      </div>
    );
  }

  if (!clientRole) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900">
            Access Denied
          </h2>
          <p className="text-slate-500">
            You don't have permission to access this page.
          </p>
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            MLA Office Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {clientRole.client_name} ({clientRole.client_code})
            {clientRole.constituency && ` • ${clientRole.constituency}`}
            {clientRole.party && ` • ${clientRole.party}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
            Role: {clientRole.role}
          </Badge>
        </div>
      </div>

      {/* Module Tabs */}
      <Tabs
        value={activeModule}
        onValueChange={(v) => setActiveModule(v as typeof activeModule)}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-4">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="flex items-center gap-2"
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Visitors Tab */}
        <TabsContent value="visitors" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search visitors by name, phone, village..."
                value={visitorSearch}
                onChange={(e) => setVisitorSearch(e.target.value)}
                className="pl-9 h-10"
                onKeyDown={(e) => e.key === "Enter" && fetchVisitors()}
              />
            </div>
            <Select
              value={visitorStatusFilter}
              onValueChange={(v) => setVisitorStatusFilter(v || "")}
            >
              <SelectTrigger className="w-[180px] h-10">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setVisitorPage(1);
                fetchVisitors();
              }}
              className="h-10"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => openVisitorDialog()} className="h-10">
              <Plus className="h-4 w-4 mr-2" />
              Register Visitor
            </Button>
          </div>

          {renderVisitorsTable()}

          {/* Pagination */}
          {visitorsTotal > visitorsPerPage && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Showing {(visitorPage - 1) * visitorsPerPage + 1} to{" "}
                {Math.min(visitorPage * visitorsPerPage, visitorsTotal)} of{" "}
                {visitorsTotal}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={visitorPage === 1}
                  onClick={() => setVisitorPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={visitorPage * visitorsPerPage >= visitorsTotal}
                  onClick={() => setVisitorPage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* File Tracking Tab */}
        <TabsContent value="files" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search files by name, description, category..."
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
                className="pl-9 h-10"
                onKeyDown={(e) => e.key === "Enter" && fetchFiles()}
              />
            </div>
            <Input
              placeholder="Category"
              value={fileCategoryFilter}
              onChange={(e) => setFileCategoryFilter(e.target.value)}
              className="w-[180px] h-10"
            />
            <div className="flex items-center gap-2">
              <Label className="text-sm whitespace-nowrap">Archived</Label>
              <Switch
                checked={fileArchiveFilter}
                onCheckedChange={(v) => setFileArchiveFilter(v)}
              />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setFilePage(1);
                fetchFiles();
              }}
              className="h-10"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => openFileDialog()} className="h-10">
              <Plus className="h-4 w-4 mr-2" />
              Add File
            </Button>
          </div>

          {renderFilesTable()}

          {/* Pagination */}
          {filesTotal > filesPerPage && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Showing {(filePage - 1) * filesPerPage + 1} to{" "}
                {Math.min(filePage * filesPerPage, filesTotal)} of {filesTotal}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={filePage === 1}
                  onClick={() => setFilePage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={filePage * filesPerPage >= filesTotal}
                  onClick={() => setFilePage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Jan Sabha Tab - UPGRADED with Stats and Cards */}
        <TabsContent value="jansabha" className="space-y-4">
          {/* Stats Cards */}
          {renderJansabhaStatsCards()}

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search Jan Sabhas by title, venue..."
                value={jansabhaSearch}
                onChange={(e) => setJansabhaSearch(e.target.value)}
                className="pl-9 h-10"
                onKeyDown={(e) => e.key === "Enter" && fetchJansabhas()}
              />
            </div>
            <Select
              value={jansabhaStatusFilter}
              onValueChange={(v) => setJansabhaStatusFilter(v || "")}
            >
              <SelectTrigger className="w-[180px] h-10">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="ongoing">Ongoing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setJansabhaPage(1);
                fetchJansabhas();
              }}
              className="h-10"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => openJansabhaDialog()} className="h-10">
              <Plus className="h-4 w-4 mr-2" />
              Schedule Jan Sabha
            </Button>
          </div>

          {/* Jan Sabha Cards */}
          {renderJansabhasCards()}

          {/* Pagination */}
          {jansabhasTotal > jansabhasPerPage && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Showing {(jansabhaPage - 1) * jansabhasPerPage + 1} to{" "}
                {Math.min(jansabhaPage * jansabhasPerPage, jansabhasTotal)} of{" "}
                {jansabhasTotal}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={jansabhaPage === 1}
                  onClick={() => setJansabhaPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={jansabhaPage * jansabhasPerPage >= jansabhasTotal}
                  onClick={() => setJansabhaPage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Visits Tab */}
        <TabsContent value="visits" className="space-y-4">
          {renderStatsCards()}

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search visits by name, purpose, location..."
                value={visitSearch}
                onChange={(e) => setVisitSearch(e.target.value)}
                className="pl-9 h-10"
                onKeyDown={(e) => e.key === "Enter" && fetchVisits()}
              />
            </div>
            <Select
              value={visitStatusFilter}
              onValueChange={(v) => setVisitStatusFilter(v || "")}
            >
              <SelectTrigger className="w-[150px] h-10">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={visitTypeFilter}
              onValueChange={(v) => setVisitTypeFilter(v || "")}
            >
              <SelectTrigger className="w-[180px] h-10">
                <SelectValue placeholder="Visit Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="CITIZEN_VISITED_MLA">
                  Citizen → MLA
                </SelectItem>
                <SelectItem value="MLA_VISITED_CITIZEN">
                  MLA → Citizen
                </SelectItem>
                <SelectItem value="CITIZEN_VISITED_MINISTER">
                  Citizen → Minister
                </SelectItem>
                <SelectItem value="MINISTER_VISITED_CITIZEN">
                  Minister → Citizen
                </SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={visitDirectionFilter}
              onValueChange={(v) => setVisitDirectionFilter(v || "")}
            >
              <SelectTrigger className="w-[150px] h-10">
                <SelectValue placeholder="Direction" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All</SelectItem>
                <SelectItem value="incoming">Incoming</SelectItem>
                <SelectItem value="outgoing">Outgoing</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setVisitPage(1);
                fetchVisits();
              }}
              className="h-10"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => openVisitDialog()} className="h-10">
              <Plus className="h-4 w-4 mr-2" />
              Create Visit
            </Button>
          </div>

          {renderVisitsTable()}

          {/* Pagination */}
          {visitsTotal > visitsPerPage && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Showing {(visitPage - 1) * visitsPerPage + 1} to{" "}
                {Math.min(visitPage * visitsPerPage, visitsTotal)} of{" "}
                {visitsTotal}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={visitPage === 1}
                  onClick={() => setVisitPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={visitPage * visitsPerPage >= visitsTotal}
                  onClick={() => setVisitPage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ============================================================
          VISITOR DIALOGS - Using custom AlertDialog
          ============================================================ */}

      {/* Visitor Create/Edit Dialog */}
      <Dialog
        open={isVisitorDialogOpen}
        onOpenChange={(open) => !open && closeVisitorDialog()}
      >
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingVisitor ? "Edit Visitor" : "Register Visitor"}
            </DialogTitle>
            <DialogDescription>
              {editingVisitor
                ? "Update the visitor details below."
                : "Fill in the details to register a new visitor."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  value={visitorFormData.full_name || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      full_name: e.target.value,
                    })
                  }
                  className={
                    visitorFormErrors.full_name ? "border-red-500" : ""
                  }
                />
                {visitorFormErrors.full_name && (
                  <p className="text-sm text-red-500">
                    {visitorFormErrors.full_name}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={visitorFormData.phone || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      phone: e.target.value,
                    })
                  }
                  className={visitorFormErrors.phone ? "border-red-500" : ""}
                />
                {visitorFormErrors.phone && (
                  <p className="text-sm text-red-500">
                    {visitorFormErrors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={visitorFormData.email || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      email: e.target.value,
                    })
                  }
                  className={visitorFormErrors.email ? "border-red-500" : ""}
                />
                {visitorFormErrors.email && (
                  <p className="text-sm text-red-500">
                    {visitorFormErrors.email}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="alternate_phone">Alternate Phone</Label>
                <Input
                  id="alternate_phone"
                  value={visitorFormData.alternate_phone || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      alternate_phone: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select
                  value={visitorFormData.gender || ""}
                  onValueChange={(v) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      gender: v || undefined,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Gender</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  min={0}
                  max={150}
                  value={visitorFormData.age || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      age: parseInt(e.target.value) || undefined,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={visitorFormData.address || ""}
                onChange={(e) =>
                  setVisitorFormData({
                    ...visitorFormData,
                    address: e.target.value,
                  })
                }
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="village">Village</Label>
                <Input
                  id="village"
                  value={visitorFormData.village || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      village: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <Input
                  id="district"
                  value={visitorFormData.district || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      district: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="constituency">Constituency</Label>
                <Input
                  id="constituency"
                  value={visitorFormData.constituency || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      constituency: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pincode">Pincode</Label>
                <Input
                  id="pincode"
                  value={visitorFormData.pincode || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      pincode: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose of Visit</Label>
              <Textarea
                id="purpose"
                value={visitorFormData.purpose || ""}
                onChange={(e) =>
                  setVisitorFormData({
                    ...visitorFormData,
                    purpose: e.target.value,
                  })
                }
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_date">Visit Date</Label>
                <Input
                  id="visit_date"
                  type="date"
                  value={visitorFormData.visit_date || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      visit_date: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit_time">Visit Time</Label>
                <Input
                  id="visit_time"
                  type="time"
                  value={visitorFormData.visit_time || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      visit_time: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="id_proof_type">ID Proof Type</Label>
                <Input
                  id="id_proof_type"
                  value={visitorFormData.id_proof_type || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      id_proof_type: e.target.value,
                    })
                  }
                  placeholder="Aadhar, PAN, Voter ID, etc."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="id_proof_number">ID Proof Number</Label>
                <Input
                  id="id_proof_number"
                  value={visitorFormData.id_proof_number || ""}
                  onChange={(e) =>
                    setVisitorFormData({
                      ...visitorFormData,
                      id_proof_number: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={visitorFormData.status || "pending"}
                onValueChange={(v) =>
                  setVisitorFormData({ ...visitorFormData, status: v as any })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeVisitorDialog}
              disabled={visitorSubmitting}
            >
              Cancel
            </Button>
            <Button onClick={handleVisitorSubmit} disabled={visitorSubmitting}>
              {visitorSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {editingVisitor ? "Update" : "Register"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Visitor View Dialog */}
      <Dialog
        open={isVisitorViewDialogOpen}
        onOpenChange={setIsVisitorViewDialogOpen}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {viewingVisitor?.full_name}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2">
              {renderStatusBadge(viewingVisitor?.status || "pending")}
              <span className="text-sm text-slate-500">
                {viewingVisitor?.phone}
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Email
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.email || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Gender
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.gender || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Age
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.age || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Village
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.village || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  District
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.district || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Constituency
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.constituency || "N/A"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Address
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.address || "N/A"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Purpose
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.purpose || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Visit Date
                </p>
                <p className="font-medium mt-0.5">
                  {formatDate(viewingVisitor?.visit_date)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Visit Time
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.visit_time || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  ID Proof
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.id_proof_type || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  ID Proof Number
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisitor?.id_proof_number || "N/A"}
                </p>
              </div>
            </div>

            {viewingVisitor?.check_ins &&
              viewingVisitor.check_ins.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                    Check-in History
                  </p>
                  <div className="space-y-2">
                    {viewingVisitor.check_ins.map((checkIn) => (
                      <div
                        key={checkIn.id}
                        className="flex items-center justify-between text-sm border-b pb-2"
                      >
                        <div>
                          <p className="font-medium">
                            Check-in: {formatDateTime(checkIn.check_in_time)}
                          </p>
                          {checkIn.check_out_time && (
                            <p className="text-slate-500">
                              Check-out:{" "}
                              {formatDateTime(checkIn.check_out_time)}
                            </p>
                          )}
                        </div>
                        {checkIn.notes && (
                          <p className="text-xs text-slate-400">
                            {checkIn.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsVisitorViewDialogOpen(false)}
            >
              Close
            </Button>
            {viewingVisitor?.id && (
              <Button
                onClick={() => {
                  setIsVisitorViewDialogOpen(false);
                  openVisitorDialog(viewingVisitor);
                }}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Visitor Delete Dialog - Using custom AlertDialog */}
      <AlertDialog
        open={isVisitorDeleteDialogOpen}
        onOpenChange={setIsVisitorDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Visitor</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this visitor? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setIsVisitorDeleteDialogOpen(false)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleVisitorDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ============================================================
          FILE DIALOGS - Updated for multipart/form-data
          ============================================================ */}

      {/* File Create/Edit Dialog */}
      <Dialog
        open={isFileDialogOpen}
        onOpenChange={(open) => !open && closeFileDialog()}
      >
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingFile ? "Edit File" : "Add File"}</DialogTitle>
            <DialogDescription>
              {editingFile
                ? "Update the file details below. Select a new file to replace the existing one."
                : "Fill in the details and select a file to upload."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="file_name">File Name *</Label>
              <Input
                id="file_name"
                value={fileFormData.file_name || ""}
                onChange={(e) =>
                  setFileFormData({
                    ...fileFormData,
                    file_name: e.target.value,
                  })
                }
                className={fileFormErrors.file_name ? "border-red-500" : ""}
              />
              {fileFormErrors.file_name && (
                <p className="text-sm text-red-500">
                  {fileFormErrors.file_name}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="file_description">Description</Label>
              <Textarea
                id="file_description"
                value={fileFormData.file_description || ""}
                onChange={(e) =>
                  setFileFormData({
                    ...fileFormData,
                    file_description: e.target.value,
                  })
                }
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>File Upload {!editingFile && "*"}</Label>
              <div className="flex items-center gap-4">
                <Input
                  ref={fileInputRef}
                  type="file"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSelectedFile(e.target.files[0]);
                      if (fileFormErrors.file) {
                        setFileFormErrors({ ...fileFormErrors, file: "" });
                      }
                    }
                  }}
                  className={fileFormErrors.file ? "border-red-500" : ""}
                />
                {selectedFile && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {selectedFile && (
                <p className="text-sm text-green-600">
                  Selected: {selectedFile.name} (
                  {formatFileSize(selectedFile.size)})
                </p>
              )}
              {fileFormErrors.file && (
                <p className="text-sm text-red-500">{fileFormErrors.file}</p>
              )}
              {editingFile && (
                <p className="text-sm text-slate-400">
                  Leave empty to keep the current file
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="file_type">File Type</Label>
                <Input
                  id="file_type"
                  value={fileFormData.file_type || ""}
                  onChange={(e) =>
                    setFileFormData({
                      ...fileFormData,
                      file_type: e.target.value,
                    })
                  }
                  placeholder="pdf, docx, jpg, etc."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={fileFormData.category || ""}
                  onChange={(e) =>
                    setFileFormData({
                      ...fileFormData,
                      category: e.target.value,
                    })
                  }
                  placeholder="Reports, Documents, etc."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sub_category">Sub Category</Label>
              <Input
                id="sub_category"
                value={fileFormData.sub_category || ""}
                onChange={(e) =>
                  setFileFormData({
                    ...fileFormData,
                    sub_category: e.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input
                id="tags"
                value={fileFormData.tags?.join(", ") || ""}
                onChange={(e) =>
                  setFileFormData({
                    ...fileFormData,
                    tags: e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="important, report, 2024"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeFileDialog}
              disabled={fileSubmitting}
            >
              Cancel
            </Button>
            <Button onClick={handleFileSubmit} disabled={fileSubmitting}>
              {fileSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {editingFile ? "Update" : "Upload"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* File View Dialog */}
      <Dialog
        open={isFileViewDialogOpen}
        onOpenChange={setIsFileViewDialogOpen}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {viewingFile?.file_name}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline">v{viewingFile?.version}</Badge>
              {viewingFile?.category && (
                <Badge variant="secondary">{viewingFile.category}</Badge>
              )}
              {viewingFile?.is_archived ? (
                <Badge variant="secondary" className="bg-slate-200">
                  Archived
                </Badge>
              ) : (
                <Badge
                  variant="default"
                  className="bg-green-100 text-green-800"
                >
                  Active
                </Badge>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {viewingFile?.file_description && (
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Description
                </p>
                <p className="font-medium mt-0.5">
                  {viewingFile.file_description}
                </p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  File Type
                </p>
                <p className="font-medium mt-0.5">
                  {viewingFile?.file_type || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  File Size
                </p>
                <p className="font-medium mt-0.5">
                  {formatFileSize(viewingFile?.file_size)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Category
                </p>
                <p className="font-medium mt-0.5">
                  {viewingFile?.category || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Sub Category
                </p>
                <p className="font-medium mt-0.5">
                  {viewingFile?.sub_category || "N/A"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Tags
                </p>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {viewingFile?.tags?.length ? (
                    viewingFile.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))
                  ) : (
                    <p className="font-medium">No tags</p>
                  )}
                </div>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Uploaded At
                </p>
                <p className="font-medium mt-0.5">
                  {formatDateTime(viewingFile?.created_at)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Updated At
                </p>
                <p className="font-medium mt-0.5">
                  {formatDateTime(viewingFile?.updated_at)}
                </p>
              </div>
            </div>
            {viewingFile?.file_url && (
              <div className="border-t pt-4">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => window.open(viewingFile.file_url, "_blank")}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open File
                </Button>
              </div>
            )}
            {viewingFile?.versions && viewingFile.versions.length > 0 && (
              <div className="border-t pt-4">
                <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                  Version History
                </p>
                <div className="space-y-1">
                  {viewingFile.versions.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between text-sm border-b pb-1"
                    >
                      <span className="font-medium">v{v.version_number}</span>
                      <span className="text-slate-500">
                        {formatDateTime(v.uploaded_at)}
                      </span>
                      {v.notes && (
                        <span className="text-xs text-slate-400">
                          {v.notes}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsFileViewDialogOpen(false)}
            >
              Close
            </Button>
            {viewingFile?.id && (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsFileViewDialogOpen(false);
                    setIsFileVersionDialogOpen(true);
                  }}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  New Version
                </Button>
                <Button
                  onClick={() => {
                    setIsFileViewDialogOpen(false);
                    openFileDialog(viewingFile);
                  }}
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* File Versions Dialog - Updated for multipart/form-data */}
      <Dialog
        open={isFileVersionDialogOpen}
        onOpenChange={setIsFileVersionDialogOpen}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {viewingFile
                ? `New Version - ${viewingFile.file_name}`
                : "File Versions"}
            </DialogTitle>
            <DialogDescription>
              {viewingFile
                ? "Upload a new version of this file"
                : "Version history for this file"}
            </DialogDescription>
          </DialogHeader>
          {viewingFile ? (
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Select File *</Label>
                <Input
                  ref={versionFileInputRef}
                  type="file"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSelectedVersionFile(e.target.files[0]);
                    }
                  }}
                />
                {selectedVersionFile && (
                  <p className="text-sm text-green-600">
                    Selected: {selectedVersionFile.name} (
                    {formatFileSize(selectedVersionFile.size)})
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsFileVersionDialogOpen(false);
                    setSelectedVersionFile(null);
                    if (versionFileInputRef.current) {
                      versionFileInputRef.current.value = "";
                    }
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleVersionSubmit}
                  disabled={!selectedVersionFile || fileSubmitting}
                >
                  {fileSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Upload Version
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-2 py-2">
              {fileVersions.length === 0 ? (
                <p className="text-center text-slate-500 py-4">
                  No versions found
                </p>
              ) : (
                fileVersions.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between border-b pb-2"
                  >
                    <div>
                      <p className="font-medium">v{v.version_number}</p>
                      {v.notes && (
                        <p className="text-sm text-slate-500">{v.notes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-500">
                        {formatDateTime(v.uploaded_at)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatFileSize(v.file_size)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsFileVersionDialogOpen(false);
                setSelectedVersionFile(null);
                if (versionFileInputRef.current) {
                  versionFileInputRef.current.value = "";
                }
              }}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* File Delete Dialog - Using custom AlertDialog */}
      <AlertDialog
        open={isFileDeleteDialogOpen}
        onOpenChange={setIsFileDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this file? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsFileDeleteDialogOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleFileDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ============================================================
          JAN SABHA DIALOGS - Using custom AlertDialog
          ============================================================ */}

      {/* Jan Sabha Create/Edit Dialog */}
      <Dialog
        open={isJansabhaDialogOpen}
        onOpenChange={(open) => !open && closeJansabhaDialog()}
      >
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingJansabha ? "Edit Jan Sabha" : "Schedule Jan Sabha"}
            </DialogTitle>
            <DialogDescription>
              {editingJansabha
                ? "Update the Jan Sabha details below."
                : "Fill in the details to schedule a new Jan Sabha."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={jansabhaFormData.title || ""}
                onChange={(e) =>
                  setJansabhaFormData({
                    ...jansabhaFormData,
                    title: e.target.value,
                  })
                }
                className={jansabhaFormErrors.title ? "border-red-500" : ""}
              />
              {jansabhaFormErrors.title && (
                <p className="text-sm text-red-500">
                  {jansabhaFormErrors.title}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={jansabhaFormData.description || ""}
                onChange={(e) =>
                  setJansabhaFormData({
                    ...jansabhaFormData,
                    description: e.target.value,
                  })
                }
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose</Label>
              <Textarea
                id="purpose"
                value={jansabhaFormData.purpose || ""}
                onChange={(e) =>
                  setJansabhaFormData({
                    ...jansabhaFormData,
                    purpose: e.target.value,
                  })
                }
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="meeting_date">Meeting Date *</Label>
                <Input
                  id="meeting_date"
                  type="date"
                  value={jansabhaFormData.meeting_date || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      meeting_date: e.target.value,
                    })
                  }
                  className={
                    jansabhaFormErrors.meeting_date ? "border-red-500" : ""
                  }
                />
                {jansabhaFormErrors.meeting_date && (
                  <p className="text-sm text-red-500">
                    {jansabhaFormErrors.meeting_date}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="venue">Venue *</Label>
                <Input
                  id="venue"
                  value={jansabhaFormData.venue || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      venue: e.target.value,
                    })
                  }
                  className={jansabhaFormErrors.venue ? "border-red-500" : ""}
                />
                {jansabhaFormErrors.venue && (
                  <p className="text-sm text-red-500">
                    {jansabhaFormErrors.venue}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_time">Start Time</Label>
                <Input
                  id="start_time"
                  type="time"
                  value={jansabhaFormData.start_time || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      start_time: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_time">End Time</Label>
                <Input
                  id="end_time"
                  type="time"
                  value={jansabhaFormData.end_time || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      end_time: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <Input
                  id="district"
                  value={jansabhaFormData.district || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      district: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="constituency">Constituency</Label>
                <Input
                  id="constituency"
                  value={jansabhaFormData.constituency || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      constituency: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="organizer">Organizer</Label>
                <Input
                  id="organizer"
                  value={jansabhaFormData.organizer || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      organizer: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_person">Contact Person</Label>
                <Input
                  id="contact_person"
                  value={jansabhaFormData.contact_person || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      contact_person: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact_phone">Contact Phone</Label>
                <Input
                  id="contact_phone"
                  value={jansabhaFormData.contact_phone || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      contact_phone: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_email">Contact Email</Label>
                <Input
                  id="contact_email"
                  type="email"
                  value={jansabhaFormData.contact_email || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      contact_email: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expected_attendees">Expected Attendees</Label>
                <Input
                  id="expected_attendees"
                  type="number"
                  min={0}
                  value={jansabhaFormData.expected_attendees || ""}
                  onChange={(e) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      expected_attendees: parseInt(e.target.value) || undefined,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={jansabhaFormData.status || "scheduled"}
                  onValueChange={(v) =>
                    setJansabhaFormData({
                      ...jansabhaFormData,
                      status: v as any,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="key_highlights">
                Key Highlights (comma separated)
              </Label>
              <Input
                id="key_highlights"
                value={jansabhaFormData.key_highlights?.join(", ") || ""}
                onChange={(e) =>
                  setJansabhaFormData({
                    ...jansabhaFormData,
                    key_highlights: e.target.value
                      .split(",")
                      .map((h) => h.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Highlight 1, Highlight 2, ..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image_url">Image URL</Label>
              <Input
                id="image_url"
                value={jansabhaFormData.image_url || ""}
                onChange={(e) =>
                  setJansabhaFormData({
                    ...jansabhaFormData,
                    image_url: e.target.value,
                  })
                }
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeJansabhaDialog}
              disabled={jansabhaSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleJansabhaSubmit}
              disabled={jansabhaSubmitting}
            >
              {jansabhaSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {editingJansabha ? "Update" : "Schedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Jan Sabha View Dialog */}
      <Dialog
        open={isJansabhaViewDialogOpen}
        onOpenChange={setIsJansabhaViewDialogOpen}
      >
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {viewingJansabha?.title}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              {renderStatusBadge(viewingJansabha?.status || "scheduled")}
              <span className="text-sm text-slate-500">
                {formatDate(viewingJansabha?.meeting_date)}
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {viewingJansabha?.description && (
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Description
                </p>
                <p className="font-medium mt-0.5">
                  {viewingJansabha.description}
                </p>
              </div>
            )}
            {viewingJansabha?.purpose && (
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Purpose
                </p>
                <p className="font-medium mt-0.5">{viewingJansabha.purpose}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Venue
                </p>
                <p className="font-medium mt-0.5">{viewingJansabha?.venue}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Time
                </p>
                <p className="font-medium mt-0.5">
                  {viewingJansabha?.start_time || "N/A"}
                  {viewingJansabha?.end_time &&
                    ` - ${viewingJansabha.end_time}`}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  District
                </p>
                <p className="font-medium mt-0.5">
                  {viewingJansabha?.district || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Constituency
                </p>
                <p className="font-medium mt-0.5">
                  {viewingJansabha?.constituency || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Organizer
                </p>
                <p className="font-medium mt-0.5">
                  {viewingJansabha?.organizer || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Attendees
                </p>
                <p className="font-medium mt-0.5">
                  {viewingJansabha?.registered_attendees || 0}
                  {viewingJansabha?.expected_attendees &&
                    ` / ${viewingJansabha.expected_attendees}`}
                </p>
              </div>
            </div>

            {viewingJansabha?.key_highlights &&
              viewingJansabha.key_highlights.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                    Key Highlights
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    {viewingJansabha.key_highlights.map((highlight, index) => (
                      <li key={index} className="text-sm">
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {viewingJansabha?.agenda_items &&
              viewingJansabha.agenda_items.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                    Agenda
                  </p>
                  <div className="space-y-2">
                    {viewingJansabha.agenda_items.map((item) => (
                      <div key={item.id} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{item.title}</span>
                            {renderPriorityBadge(item.priority)}
                            {renderStatusBadge(item.status)}
                          </div>
                          <span className="text-sm text-slate-500">
                            {item.order}
                          </span>
                        </div>
                        {item.description && (
                          <p className="text-sm text-slate-500 mt-1">
                            {item.description}
                          </p>
                        )}
                        {item.minutes && (
                          <p className="text-sm mt-1">
                            <span className="text-slate-500">Minutes: </span>
                            {item.minutes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {viewingJansabha?.attendees &&
              viewingJansabha.attendees.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                    Attendees
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {viewingJansabha.attendees.map((attendee) => (
                      <div
                        key={attendee.id}
                        className="flex items-center justify-between border-b pb-1"
                      >
                        <div>
                          <p className="font-medium text-sm">{attendee.name}</p>
                          {attendee.designation && (
                            <p className="text-xs text-slate-500">
                              {attendee.designation}
                            </p>
                          )}
                        </div>
                        {attendee.is_present ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <Clock className="h-4 w-4 text-slate-300" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsJansabhaViewDialogOpen(false)}
            >
              Close
            </Button>
            {viewingJansabha?.id && (
              <Button
                onClick={() => {
                  setIsJansabhaViewDialogOpen(false);
                  openJansabhaDialog(viewingJansabha);
                }}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Jan Sabha Delete Dialog - Using custom AlertDialog */}
      <AlertDialog
        open={isJansabhaDeleteDialogOpen}
        onOpenChange={setIsJansabhaDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Jan Sabha</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this Jan Sabha? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setIsJansabhaDeleteDialogOpen(false)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleJansabhaDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Agenda Dialog */}
      {renderAgendaDialog()}

      {/* Minutes Dialog */}
      {renderMinutesDialog()}

      {/* ============================================================
          VISIT DIALOGS - Using custom AlertDialog
          ============================================================ */}

      {/* Visit Create/Edit Dialog */}
      <Dialog
        open={isVisitDialogOpen}
        onOpenChange={(open) => !open && closeVisitDialog()}
      >
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingVisit ? "Edit Visit" : "Create Visit"}
            </DialogTitle>
            <DialogDescription>
              {editingVisit
                ? "Update the visit details below."
                : "Fill in the details to create a new visit."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Visit Type */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_type">Visit Type *</Label>
                <Select
                  value={visitFormData.visit_type || ""}
                  onValueChange={(v) =>
                    setVisitFormData({
                      ...visitFormData,
                      visit_type:
                        (v as
                          | "CITIZEN_VISITED_MLA"
                          | "MLA_VISITED_CITIZEN"
                          | "CITIZEN_VISITED_MINISTER"
                          | "MINISTER_VISITED_CITIZEN") || undefined,
                    })
                  }
                >
                  <SelectTrigger
                    className={
                      visitFormErrors.visit_type ? "border-red-500" : ""
                    }
                  >
                    <SelectValue placeholder="Select Visit Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CITIZEN_VISITED_MLA">
                      Citizen → MLA
                    </SelectItem>
                    <SelectItem value="MLA_VISITED_CITIZEN">
                      MLA → Citizen
                    </SelectItem>
                    <SelectItem value="CITIZEN_VISITED_MINISTER">
                      Citizen → Minister
                    </SelectItem>
                    <SelectItem value="MINISTER_VISITED_CITIZEN">
                      Minister → Citizen
                    </SelectItem>
                  </SelectContent>
                </Select>
                {visitFormErrors.visit_type && (
                  <p className="text-sm text-red-500">
                    {visitFormErrors.visit_type}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="direction">Direction *</Label>
                <Select
                  value={visitFormData.direction || "incoming"}
                  onValueChange={(v) =>
                    setVisitFormData({
                      ...visitFormData,
                      direction: v as "incoming" | "outgoing",
                    })
                  }
                >
                  <SelectTrigger
                    className={
                      visitFormErrors.direction ? "border-red-500" : ""
                    }
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="incoming">Incoming</SelectItem>
                    <SelectItem value="outgoing">Outgoing</SelectItem>
                  </SelectContent>
                </Select>
                {visitFormErrors.direction && (
                  <p className="text-sm text-red-500">
                    {visitFormErrors.direction}
                  </p>
                )}
              </div>
            </div>

            {/* Person & Office Level */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="person_level">Person Level *</Label>
                <Select
                  value={visitFormData.person_level || ""}
                  onValueChange={(v) =>
                    setVisitFormData({
                      ...visitFormData,
                      person_level: v as "MLA" | "MP" | "MINISTER",
                    })
                  }
                >
                  <SelectTrigger
                    className={
                      visitFormErrors.person_level ? "border-red-500" : ""
                    }
                  >
                    <SelectValue placeholder="Select Person Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MLA">MLA</SelectItem>
                    <SelectItem value="MP">MP</SelectItem>
                    <SelectItem value="MINISTER">Minister</SelectItem>
                  </SelectContent>
                </Select>
                {visitFormErrors.person_level && (
                  <p className="text-sm text-red-500">
                    {visitFormErrors.person_level}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="office_level">Office Level *</Label>
                <Select
                  value={visitFormData.office_level || ""}
                  onValueChange={(v) =>
                    setVisitFormData({
                      ...visitFormData,
                      office_level: v as
                        | "VIDHAN_SABHA"
                        | "LOK_SABHA"
                        | "STATE"
                        | "PARLIAMENT",
                    })
                  }
                >
                  <SelectTrigger
                    className={
                      visitFormErrors.office_level ? "border-red-500" : ""
                    }
                  >
                    <SelectValue placeholder="Select Office Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VIDHAN_SABHA">Vidhan Sabha</SelectItem>
                    <SelectItem value="LOK_SABHA">Lok Sabha</SelectItem>
                    <SelectItem value="STATE">State</SelectItem>
                    <SelectItem value="PARLIAMENT">Parliament</SelectItem>
                  </SelectContent>
                </Select>
                {visitFormErrors.office_level && (
                  <p className="text-sm text-red-500">
                    {visitFormErrors.office_level}
                  </p>
                )}
              </div>
            </div>

            {/* MLA/Minister Details */}
            <div className="space-y-2">
              <Label htmlFor="mla_name">MLA/Minister Name *</Label>
              <Input
                id="mla_name"
                value={visitFormData.mla_name || ""}
                onChange={(e) =>
                  setVisitFormData({
                    ...visitFormData,
                    mla_name: e.target.value,
                  })
                }
                className={visitFormErrors.mla_name ? "border-red-500" : ""}
              />
              {visitFormErrors.mla_name && (
                <p className="text-sm text-red-500">
                  {visitFormErrors.mla_name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="mla_role">MLA/Minister Role</Label>
                <Input
                  id="mla_role"
                  value={visitFormData.mla_role || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      mla_role: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mla_constituency">Constituency</Label>
                <Input
                  id="mla_constituency"
                  value={visitFormData.mla_constituency || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      mla_constituency: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mla_department">Department</Label>
              <Input
                id="mla_department"
                value={visitFormData.mla_department || ""}
                onChange={(e) =>
                  setVisitFormData({
                    ...visitFormData,
                    mla_department: e.target.value,
                  })
                }
              />
            </div>

            {/* Visitor Details (if citizen visited) */}
            <Separator />
            <p className="text-sm font-medium text-slate-500">
              Visitor Details
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visitor_name">Visitor Name</Label>
                <Input
                  id="visitor_name"
                  value={visitFormData.visitor_name || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_name: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visitor_phone">Visitor Phone</Label>
                <Input
                  id="visitor_phone"
                  value={visitFormData.visitor_phone || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_phone: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visitor_voter_id">Voter ID</Label>
                <Input
                  id="visitor_voter_id"
                  value={visitFormData.visitor_voter_id || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_voter_id: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visitor_village">Village</Label>
                <Input
                  id="visitor_village"
                  value={visitFormData.visitor_village || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_village: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visitor_district">District</Label>
                <Input
                  id="visitor_district"
                  value={visitFormData.visitor_district || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_district: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visitor_constituency">Constituency</Label>
                <Input
                  id="visitor_constituency"
                  value={visitFormData.visitor_constituency || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_constituency: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visitor_occupation">Occupation</Label>
                <Input
                  id="visitor_occupation"
                  value={visitFormData.visitor_occupation || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_occupation: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visitor_age">Age</Label>
                <Input
                  id="visitor_age"
                  type="number"
                  min={0}
                  max={150}
                  value={visitFormData.visitor_age || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_age: parseInt(e.target.value) || undefined,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visitor_gender">Gender</Label>
                <Select
                  value={visitFormData.visitor_gender || ""}
                  onValueChange={(v) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_gender: v || "",
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Gender</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="visitor_caste">Caste</Label>
                <Input
                  id="visitor_caste"
                  value={visitFormData.visitor_caste || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visitor_caste: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="visitor_email">Visitor Email</Label>
              <Input
                id="visitor_email"
                type="email"
                value={visitFormData.visitor_email || ""}
                onChange={(e) =>
                  setVisitFormData({
                    ...visitFormData,
                    visitor_email: e.target.value,
                  })
                }
              />
            </div>

            {/* Visit Details */}
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_date">Visit Date *</Label>
                <Input
                  id="visit_date"
                  type="date"
                  value={visitFormData.visit_date || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visit_date: e.target.value,
                    })
                  }
                  className={visitFormErrors.visit_date ? "border-red-500" : ""}
                />
                {visitFormErrors.visit_date && (
                  <p className="text-sm text-red-500">
                    {visitFormErrors.visit_date}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit_time">Visit Time</Label>
                <Input
                  id="visit_time"
                  type="time"
                  value={visitFormData.visit_time || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      visit_time: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={visitFormData.location || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      location: e.target.value,
                    })
                  }
                  className={visitFormErrors.location ? "border-red-500" : ""}
                />
                {visitFormErrors.location && (
                  <p className="text-sm text-red-500">
                    {visitFormErrors.location}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="venue">Venue</Label>
                <Input
                  id="venue"
                  value={visitFormData.venue || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      venue: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose *</Label>
              <Textarea
                id="purpose"
                value={visitFormData.purpose || ""}
                onChange={(e) =>
                  setVisitFormData({
                    ...visitFormData,
                    purpose: e.target.value,
                  })
                }
                rows={2}
                className={visitFormErrors.purpose ? "border-red-500" : ""}
              />
              {visitFormErrors.purpose && (
                <p className="text-sm text-red-500">
                  {visitFormErrors.purpose}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={visitFormData.remarks || ""}
                onChange={(e) =>
                  setVisitFormData({
                    ...visitFormData,
                    remarks: e.target.value,
                  })
                }
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={visitFormData.status || "scheduled"}
                  onValueChange={(v) =>
                    setVisitFormData({ ...visitFormData, status: v as any })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  value={visitFormData.duration || ""}
                  onChange={(e) =>
                    setVisitFormData({
                      ...visitFormData,
                      duration: e.target.value,
                    })
                  }
                  placeholder="e.g., 30 mins, 1 hour"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="follow_up_date">Follow-up Date</Label>
              <Input
                id="follow_up_date"
                type="date"
                value={visitFormData.follow_up_date || ""}
                onChange={(e) =>
                  setVisitFormData({
                    ...visitFormData,
                    follow_up_date: e.target.value,
                  })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeVisitDialog}
              disabled={visitSubmitting}
            >
              Cancel
            </Button>
            <Button onClick={handleVisitSubmit} disabled={visitSubmitting}>
              {visitSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {editingVisit ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Visit View Dialog */}
      <Dialog
        open={isVisitViewDialogOpen}
        onOpenChange={setIsVisitViewDialogOpen}
      >
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {getVisitTypeLabel(viewingVisit?.visit_type || "")}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              {renderStatusBadge(viewingVisit?.status || "scheduled")}
              <span className="text-sm text-slate-500">
                {formatDate(viewingVisit?.visit_date)}
              </span>
              <Badge variant="outline" className="text-xs">
                {viewingVisit?.direction === "incoming"
                  ? "← Incoming"
                  : "→ Outgoing"}
              </Badge>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  MLA/Minister
                </p>
                <p className="font-medium mt-0.5">{viewingVisit?.mla_name}</p>
                {viewingVisit?.mla_role && (
                  <p className="text-xs text-slate-500">
                    {viewingVisit.mla_role}
                  </p>
                )}
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Person Level
                </p>
                <p className="font-medium mt-0.5">
                  {getPersonLevelLabel(viewingVisit?.person_level || "")}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Office Level
                </p>
                <p className="font-medium mt-0.5">
                  {getOfficeLevelLabel(viewingVisit?.office_level || "")}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Constituency
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisit?.mla_constituency || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Location
                </p>
                <p className="font-medium mt-0.5">{viewingVisit?.location}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Venue
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisit?.venue || "N/A"}
                </p>
              </div>
            </div>

            {viewingVisit?.visitor_name && (
              <>
                <Separator />
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                    Visitor Details
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500 text-xs">Name</p>
                      <p className="font-medium">{viewingVisit.visitor_name}</p>
                    </div>
                    {viewingVisit.visitor_phone && (
                      <div>
                        <p className="text-slate-500 text-xs">Phone</p>
                        <p className="font-medium">
                          {viewingVisit.visitor_phone}
                        </p>
                      </div>
                    )}
                    {viewingVisit.visitor_voter_id && (
                      <div>
                        <p className="text-slate-500 text-xs">Voter ID</p>
                        <p className="font-medium">
                          {viewingVisit.visitor_voter_id}
                        </p>
                      </div>
                    )}
                    {viewingVisit.visitor_village && (
                      <div>
                        <p className="text-slate-500 text-xs">Village</p>
                        <p className="font-medium">
                          {viewingVisit.visitor_village}
                        </p>
                      </div>
                    )}
                    {viewingVisit.visitor_district && (
                      <div>
                        <p className="text-slate-500 text-xs">District</p>
                        <p className="font-medium">
                          {viewingVisit.visitor_district}
                        </p>
                      </div>
                    )}
                    {viewingVisit.visitor_constituency && (
                      <div>
                        <p className="text-slate-500 text-xs">Constituency</p>
                        <p className="font-medium">
                          {viewingVisit.visitor_constituency}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            <Separator />
            <div>
              <p className="text-slate-500 text-xs uppercase tracking-wider">
                Purpose
              </p>
              <p className="font-medium mt-0.5">{viewingVisit?.purpose}</p>
            </div>

            {viewingVisit?.remarks && (
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Remarks
                </p>
                <p className="font-medium mt-0.5">{viewingVisit.remarks}</p>
              </div>
            )}

            {viewingVisit?.resolution && (
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Resolution
                </p>
                <p className="font-medium mt-0.5">{viewingVisit.resolution}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Frequency
                </p>
                <p className="font-medium mt-0.5">
                  {viewingVisit?.visitor_frequency_count} visit
                  {viewingVisit?.visitor_frequency_count !== 1 ? "s" : ""}
                  {viewingVisit?.is_first_visit && " (First Visit)"}
                </p>
              </div>
              {viewingVisit?.follow_up_date && (
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">
                    Follow-up Date
                  </p>
                  <p className="font-medium mt-0.5">
                    {formatDate(viewingVisit.follow_up_date)}
                  </p>
                </div>
              )}
              {viewingVisit?.duration && (
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">
                    Duration
                  </p>
                  <p className="font-medium mt-0.5">{viewingVisit.duration}</p>
                </div>
              )}
            </div>

            {viewingVisit?.team_members &&
              viewingVisit.team_members.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                    Team Members
                  </p>
                  <div className="space-y-1">
                    {viewingVisit.team_members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between text-sm border-b pb-1"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {member.member_name}
                          </span>
                          {member.is_lead && (
                            <Badge
                              variant="default"
                              className="text-xs bg-blue-100 text-blue-800"
                            >
                              Lead
                            </Badge>
                          )}
                        </div>
                        <div className="text-right">
                          {member.member_role && (
                            <span className="text-slate-500 text-xs">
                              {member.member_role}
                            </span>
                          )}
                          {member.member_phone && (
                            <span className="text-slate-400 text-xs ml-2">
                              {member.member_phone}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsVisitViewDialogOpen(false)}
            >
              Close
            </Button>
            {viewingVisit?.id && (
              <Button
                onClick={() => {
                  setIsVisitViewDialogOpen(false);
                  openVisitDialog(viewingVisit);
                }}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Visit Delete Dialog - Using custom AlertDialog */}
      <AlertDialog
        open={isVisitDeleteDialogOpen}
        onOpenChange={setIsVisitDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Visit</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this visit? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setIsVisitDeleteDialogOpen(false)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleVisitDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Visit Resolution Dialog */}
      <Dialog
        open={isVisitResolutionDialogOpen}
        onOpenChange={setIsVisitResolutionDialogOpen}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Resolve Visit</DialogTitle>
            <DialogDescription>
              Enter the resolution details for this visit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="resolution">Resolution Details *</Label>
              <Textarea
                id="resolution"
                placeholder="Describe the resolution..."
                rows={4}
                value={visitFormData.resolution || ""}
                onChange={(e) =>
                  setVisitFormData({
                    ...visitFormData,
                    resolution: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="resolution_status">Status</Label>
              <Select
                value={visitFormData.status || "resolved"}
                onValueChange={(v) =>
                  setVisitFormData({ ...visitFormData, status: v as any })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsVisitResolutionDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (editingVisit && visitFormData.resolution) {
                  handleVisitResolution(
                    editingVisit.id,
                    visitFormData.resolution,
                    visitFormData.status || "resolved",
                  );
                }
              }}
              disabled={!visitFormData.resolution}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Resolve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
