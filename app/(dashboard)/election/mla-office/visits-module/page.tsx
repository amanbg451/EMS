"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Briefcase,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
  Loader2,
  MoreVertical,
  MoveLeft,
  MoveRight,
  User,
  Building2,
  Users,
  Timer,
  Check,
  BadgeCheck,
  Save,
  BadgeX,
  ClockArrowUp,
  ClockArrowDown,
  X,
  FileText,
  Download,
  UserPlus,
  UserCog,
  BarChart3,
  PieChart,
  TrendingUp,
  FileBarChart,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";

// ============================================================
// TYPES
// ============================================================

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

interface Visit {
  id: string;
  visit_type: "CITIZEN_VISITED_MLA" | "MLA_VISITED_CITIZEN" | "CITIZEN_VISITED_MINISTER" | "MINISTER_VISITED_CITIZEN";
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
  status: "scheduled" | "pending" | "in_progress" | "resolved" | "approved" | "rejected" | "completed";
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

interface VisitListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: Visit[];
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    scheduled: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    resolved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  };
  return map[status] || map.pending;
};

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    scheduled: "Scheduled",
    pending: "Pending",
    in_progress: "In Progress",
    resolved: "Resolved",
    approved: "Approved",
    rejected: "Rejected",
    completed: "Completed",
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

const getDirectionIcon = (direction: string) => {
  return direction === "incoming" ? MoveLeft : MoveRight;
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

const formatFileSize = (bytes?: number) => {
  if (!bytes) return "N/A";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ============================================================
// CHART COLORS
// ============================================================

const CHART_COLORS = {
  scheduled: "#8b5cf6",
  pending: "#f59e0b",
  in_progress: "#3b82f6",
  resolved: "#10b981",
  approved: "#22c55e",
  rejected: "#ef4444",
  completed: "#22c55e",
  incoming: "#8b5cf6",
  outgoing: "#f97316",
};

const PIE_COLORS = ["#8b5cf6", "#f59e0b", "#3b82f6", "#10b981", "#22c55e", "#ef4444", "#f97316"];

// ============================================================
// STATS CARD COMPONENT
// ============================================================

const StatsCard = ({ 
  title, 
  value, 
  icon: Icon, 
  color, 
  subtitle,
  trend,
  trendValue,
}: { 
  title: string;
  value: string | number;
  icon: any;
  color: string;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}) => {
  const trendColor = trend === 'up' ? '#22c55e' : trend === 'down' ? '#dc2626' : '#6b7280';
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingUp : TrendingUp;

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}
      className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm transition-all duration-300"
    >
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {value}
          </div>
          {subtitle && (
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</div>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-1">
              <TrendIcon size={14} className={trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-slate-400'} />
              <span className="text-xs font-semibold" style={{ color: trendColor }}>{trendValue}</span>
            </div>
          )}
        </div>
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: color + '15' }}
        >
          <Icon size={22} color={color} />
        </div>
      </div>
    </motion.div>
  );
};

// ============================================================
// MAIN VISITS MODULE COMPONENT
// ============================================================

interface VisitsModuleProps {
  clientId: string;
  visitAPI: any;
  toast: {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
  };
}

export function VisitsModule({ clientId, visitAPI, toast }: VisitsModuleProps) {
  // ============================================================
  // STATE
  // ============================================================
  const [visits, setVisits] = useState<Visit[]>([]);
  const [visitsTotal, setVisitsTotal] = useState(0);
  const [visitsStats, setVisitsStats] = useState<VisitStatsResponse | null>(null);
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [visitSearch, setVisitSearch] = useState("");
  const [visitStatusFilter, setVisitStatusFilter] = useState<string>("");
  const [visitTypeFilter, setVisitTypeFilter] = useState<string>("");
  const [visitDirectionFilter, setVisitDirectionFilter] = useState<string>("");
  const [visitPersonLevelFilter, setVisitPersonLevelFilter] = useState<string>("");
  const [visitOfficeLevelFilter, setVisitOfficeLevelFilter] = useState<string>("");
  const [visitPage, setVisitPage] = useState(1);
  const visitsPerPage = 10;
  const [activeTab, setActiveTab] = useState("overview");

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isResolutionDialogOpen, setIsResolutionDialogOpen] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);

  // Form states
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  const [viewingVisit, setViewingVisit] = useState<Visit | null>(null);
  const [deletingVisitId, setDeletingVisitId] = useState<string | null>(null);
  const [visitFormData, setVisitFormData] = useState<Partial<Visit>>({});
  const [visitFormErrors, setVisitFormErrors] = useState<Record<string, string>>({});
  const [visitSubmitting, setVisitSubmitting] = useState(false);
  const [visitResolutionData, setVisitResolutionData] = useState({ 
    resolution: "", 
    status: "resolved" 
  });
  const [reportPeriod, setReportPeriod] = useState("monthly");

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchVisits = useCallback(async () => {
    if (!clientId) return;
    try {
      setVisitsLoading(true);
      const [visitsResponse, statsResponse] = await Promise.all([
        visitAPI.getAll({
          client_id: clientId,
          skip: (visitPage - 1) * visitsPerPage,
          limit: visitsPerPage,
          status: visitStatusFilter || undefined,
          visit_type: visitTypeFilter || undefined,
          direction: visitDirectionFilter || undefined,
          person_level: visitPersonLevelFilter || undefined,
          office_level: visitOfficeLevelFilter || undefined,
          search: visitSearch || undefined,
        }),
        visitAPI.getStats(clientId),
      ]);
      setVisits(visitsResponse.items);
      setVisitsTotal(visitsResponse.total);
      setVisitsStats(statsResponse);
    } catch (error) {
      console.error("Error fetching visits:", error);
      toast.error("Error", "Failed to fetch visits. Please try again.");
    } finally {
      setVisitsLoading(false);
    }
  }, [clientId, visitPage, visitStatusFilter, visitTypeFilter, visitDirectionFilter, visitPersonLevelFilter, visitOfficeLevelFilter, visitSearch]);

  useEffect(() => {
    fetchVisits();
  }, [fetchVisits]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const openCreateDialog = () => {
    setVisitFormData({
      client_id: clientId,
      status: "scheduled",
      direction: "incoming",
      person_level: "MLA",
      office_level: "VIDHAN_SABHA",
      is_active: true,
    });
    setVisitFormErrors({});
    setIsCreateDialogOpen(true);
  };

  const openEditDialog = (visit: Visit) => {
    setEditingVisit(visit);
    setVisitFormData(visit);
    setVisitFormErrors({});
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (visit: Visit) => {
    setViewingVisit(visit);
    setIsViewDialogOpen(true);
  };

  const openDeleteDialog = (id: string) => {
    setDeletingVisitId(id);
    setIsDeleteDialogOpen(true);
  };

  const openResolutionDialog = (visit: Visit) => {
    setEditingVisit(visit);
    setVisitResolutionData({
      resolution: visit.resolution || "",
      status: visit.status || "resolved",
    });
    setIsResolutionDialogOpen(true);
  };

  const closeCreateDialog = () => {
    setIsCreateDialogOpen(false);
    setVisitFormData({});
    setVisitFormErrors({});
  };

  const closeEditDialog = () => {
    setIsEditDialogOpen(false);
    setEditingVisit(null);
    setVisitFormData({});
    setVisitFormErrors({});
  };

  const closeViewDialog = () => {
    setIsViewDialogOpen(false);
    setViewingVisit(null);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletingVisitId(null);
  };

  const closeResolutionDialog = () => {
    setIsResolutionDialogOpen(false);
    setEditingVisit(null);
    setVisitResolutionData({ resolution: "", status: "resolved" });
  };

  const closeReportDialog = () => {
    setIsReportDialogOpen(false);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!visitFormData.visit_type) errors.visit_type = "Visit type is required";
    if (!visitFormData.direction) errors.direction = "Direction is required";
    if (!visitFormData.person_level) errors.person_level = "Person level is required";
    if (!visitFormData.office_level) errors.office_level = "Office level is required";
    if (!visitFormData.visit_date) errors.visit_date = "Visit date is required";
    if (!visitFormData.location?.trim()) errors.location = "Location is required";
    if (!visitFormData.mla_name?.trim()) errors.mla_name = "MLA/Minister name is required";
    if (!visitFormData.purpose?.trim()) errors.purpose = "Purpose is required";
    setVisitFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    try {
      setVisitSubmitting(true);
      
      const data = { ...visitFormData };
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
      
      data.client_id = clientId;
      
      const cleanData: Record<string, any> = Object.fromEntries(
        Object.entries(data).filter(
          ([_, value]) => value !== undefined && value !== null && value !== ''
        )
      );
      
      cleanData.client_id = clientId;

      await visitAPI.create(cleanData);
      toast.success("Success", "Visit created successfully.");
      await fetchVisits();
      closeCreateDialog();
    } catch (error: any) {
      console.error("Error creating visit:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to create visit.");
    } finally {
      setVisitSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!validateForm() || !editingVisit) return;
    try {
      setVisitSubmitting(true);
      
      const data = { ...visitFormData };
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
      
      data.client_id = clientId;
      
      const cleanData: Record<string, any> = Object.fromEntries(
        Object.entries(data).filter(
          ([_, value]) => value !== undefined && value !== null && value !== ''
        )
      );

      await visitAPI.update(editingVisit.id, cleanData);
      toast.success("Success", "Visit updated successfully.");
      await fetchVisits();
      closeEditDialog();
    } catch (error: any) {
      console.error("Error updating visit:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update visit.");
    } finally {
      setVisitSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingVisitId) return;
    try {
      await visitAPI.delete(deletingVisitId);
      toast.success("Success", "Visit deleted successfully.");
      await fetchVisits();
      closeDeleteDialog();
    } catch (error: any) {
      console.error("Error deleting visit:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to delete visit.");
    }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await visitAPI.updateStatus(id, status);
      toast.success("Success", `Visit status updated to ${getStatusLabel(status)}.`);
      await fetchVisits();
    } catch (error: any) {
      console.error("Error updating status:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update status.");
    }
  };

  const handleResolution = async () => {
    if (!editingVisit) return;
    try {
      await visitAPI.updateResolution(
        editingVisit.id,
        visitResolutionData.resolution,
        visitResolutionData.status
      );
      toast.success("Success", "Visit resolution updated successfully.");
      await fetchVisits();
      closeResolutionDialog();
    } catch (error: any) {
      console.error("Error updating resolution:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update resolution.");
    }
  };

  // ============================================================
  // REPORT GENERATION
  // ============================================================

  const generateReportData = () => {
    if (!visitsStats || !visits) return null;

    // Status distribution data
    const statusData = [
      { name: "Pending", value: visitsStats.pending, color: CHART_COLORS.pending },
      { name: "In Progress", value: visitsStats.in_progress, color: CHART_COLORS.in_progress },
      { name: "Resolved", value: visitsStats.resolved, color: CHART_COLORS.resolved },
      { name: "Approved", value: visitsStats.approved, color: CHART_COLORS.approved },
      { name: "Rejected", value: visitsStats.rejected, color: CHART_COLORS.rejected },
      { name: "Completed", value: visitsStats.completed, color: CHART_COLORS.completed },
    ].filter(item => item.value > 0);

    // Direction data
    const directionData = [
      { name: "Incoming", value: visitsStats.incoming, color: CHART_COLORS.incoming },
      { name: "Outgoing", value: visitsStats.outgoing, color: CHART_COLORS.outgoing },
    ];

    // Person level data
    const personLevelData = Object.entries(visitsStats.by_person_level || {}).map(([key, value]) => ({
      name: getPersonLevelLabel(key),
      value: value,
    }));

    // Office level data
    const officeLevelData = Object.entries(visitsStats.by_office_level || {}).map(([key, value]) => ({
      name: getOfficeLevelLabel(key),
      value: value,
    }));

    // Visit type distribution
    const visitTypeCounts: Record<string, number> = {};
    visits.forEach(visit => {
      const type = visit.visit_type;
      visitTypeCounts[type] = (visitTypeCounts[type] || 0) + 1;
    });
    const visitTypeData = Object.entries(visitTypeCounts).map(([key, value]) => ({
      name: getVisitTypeLabel(key),
      value: value,
    }));

    // Monthly trend (simulated based on created_at dates)
    const monthlyData: Record<string, number> = {};
    visits.forEach(visit => {
      const month = formatDate(visit.created_at).split(' ')[1] + ' ' + formatDate(visit.created_at).split(' ')[2];
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });
    const trendData = Object.entries(monthlyData).map(([name, visits]) => ({ name, visits }));

    return {
      statusData,
      directionData,
      personLevelData,
      officeLevelData,
      visitTypeData,
      trendData,
      summary: {
        total: visitsStats.total_visits,
        completionRate: visitsStats.total_visits > 0 
          ? Math.round(((visitsStats.completed + visitsStats.resolved + visitsStats.approved) / visitsStats.total_visits) * 100)
          : 0,
        pendingRate: visitsStats.total_visits > 0 
          ? Math.round((visitsStats.pending / visitsStats.total_visits) * 100)
          : 0,
        firstVisits: visitsStats.first_visits,
        multipleVisits: visitsStats.multiple_visits,
      }
    };
  };

  const downloadReport = () => {
    const reportData = generateReportData();
    if (!reportData) return;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Visits Report</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
    .header h1 { font-size: 28px; margin: 0; }
    .header p { color: #666; margin: 5px 0; }
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
    .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; }
    .summary-card h3 { margin: 0; font-size: 14px; color: #666; }
    .summary-card .value { font-size: 28px; font-weight: bold; margin: 10px 0; }
    .section { margin-bottom: 30px; }
    .section h2 { font-size: 20px; border-bottom: 2px solid #eee; padding-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f9fa; font-weight: 600; }
    .chart-container { display: flex; flex-wrap: wrap; gap: 30px; margin-top: 20px; }
    .chart-box { flex: 1; min-width: 300px; }
    .chart-box h4 { margin: 0 0 10px 0; color: #555; }
    .bar { display: flex; align-items: center; gap: 10px; margin: 5px 0; }
    .bar-label { width: 120px; font-size: 13px; }
    .bar-track { flex: 1; height: 24px; background: #f0f0f0; border-radius: 4px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 4px; transition: width 0.5s; display: flex; align-items: center; justify-content: flex-end; padding-right: 8px; color: white; font-size: 12px; font-weight: 500; }
    .status-badge { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; }
    .footer { margin-top: 40px; text-align: center; color: #999; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📊 Visits Report</h1>
    <p>Generated on ${new Date().toLocaleString('en-IN')}</p>
    <p>Client ID: ${clientId}</p>
  </div>

  <div class="summary">
    <div class="summary-card">
      <h3>Total Visits</h3>
      <div class="value">${reportData.summary.total}</div>
    </div>
    <div class="summary-card">
      <h3>Completion Rate</h3>
      <div class="value">${reportData.summary.completionRate}%</div>
    </div>
    <div class="summary-card">
      <h3>First Time Visitors</h3>
      <div class="value">${reportData.summary.firstVisits}</div>
    </div>
    <div class="summary-card">
      <h3>Multiple Visits</h3>
      <div class="value">${reportData.summary.multipleVisits}</div>
    </div>
  </div>

  <div class="section">
    <h2>📈 Status Distribution</h2>
    <div class="chart-container">
      <div class="chart-box">
        ${reportData.statusData.map(item => `
          <div class="bar">
            <span class="bar-label">${item.name}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${(item.value / reportData.summary.total) * 100}%; background: ${item.color}">
                ${item.value}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>

  <div class="section">
    <h2>🔄 Direction Analysis</h2>
    <div class="chart-container">
      <div class="chart-box">
        ${reportData.directionData.map(item => `
          <div class="bar">
            <span class="bar-label">${item.name}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${(item.value / reportData.summary.total) * 100}%; background: ${item.color}">
                ${item.value}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>

  <div class="section">
    <h2>👤 Person Level Distribution</h2>
    <div class="chart-container">
      <div class="chart-box">
        ${reportData.personLevelData.map(item => `
          <div class="bar">
            <span class="bar-label">${item.name}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${(item.value / reportData.summary.total) * 100}%; background: #8b5cf6">
                ${item.value}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>

  <div class="section">
    <h2>🏛️ Office Level Distribution</h2>
    <div class="chart-container">
      <div class="chart-box">
        ${reportData.officeLevelData.map(item => `
          <div class="bar">
            <span class="bar-label">${item.name}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${(item.value / reportData.summary.total) * 100}%; background: #3b82f6">
                ${item.value}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>

  <div class="section">
    <h2>📋 Visit Type Distribution</h2>
    <div class="chart-container">
      <div class="chart-box">
        ${reportData.visitTypeData.map(item => `
          <div class="bar">
            <span class="bar-label">${item.name}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${(item.value / reportData.summary.total) * 100}%; background: #f97316">
                ${item.value}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>

  <div class="section">
    <h2>📝 Recent Visits</h2>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>MLA/Minister</th>
          <th>Visitor</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${visits.slice(0, 10).map(visit => `
          <tr>
            <td>${formatDate(visit.visit_date)}</td>
            <td>${getVisitTypeLabel(visit.visit_type)}</td>
            <td>${visit.mla_name}</td>
            <td>${visit.visitor_name || 'N/A'}</td>
            <td><span class="status-badge" style="background: ${getStatusColor(visit.status)}">${getStatusLabel(visit.status)}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="footer">
    <p>This report was generated automatically. Data is for informational purposes only.</p>
  </div>
</body>
</html>
    `;

    // Create blob and download
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visits-report-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success("Success", "Report downloaded successfully!");
  };

  // ============================================================
  // RENDER FUNCTIONS
  // ============================================================

  const renderStatusBadge = (status: string) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
        {getStatusLabel(status)}
      </span>
    );
  };

  const renderStatsCards = () => {
    if (!visitsStats) return null;

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatsCard 
          title="Total" 
          value={visitsStats.total_visits} 
          icon={Briefcase} 
          color="#6366f1" 
        />
        <StatsCard 
          title="Pending" 
          value={visitsStats.pending} 
          icon={ClockIcon} 
          color="#f59e0b" 
        />
        <StatsCard 
          title="In Progress" 
          value={visitsStats.in_progress} 
          icon={ClockArrowUp} 
          color="#3b82f6" 
        />
        <StatsCard 
          title="Completed" 
          value={visitsStats.completed} 
          icon={CheckCircle} 
          color="#22c55e" 
          trend="up"
          trendValue="+12%"
        />
        <StatsCard 
          title="Incoming" 
          value={visitsStats.incoming} 
          icon={MoveLeft} 
          color="#8b5cf6" 
        />
        <StatsCard 
          title="Outgoing" 
          value={visitsStats.outgoing} 
          icon={MoveRight} 
          color="#f97316" 
        />
      </div>
    );
  };

  const renderCharts = () => {
    const reportData = generateReportData();
    if (!reportData) return null;

    return (
      <div className="space-y-6">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="status">Status</TabsTrigger>
            <TabsTrigger value="distribution">Distribution</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Status Distribution</CardTitle>
                  <CardDescription>Breakdown by visit status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie
                          data={reportData.statusData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {reportData.statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color || PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Direction Analysis</CardTitle>
                  <CardDescription>Incoming vs Outgoing visits</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={reportData.directionData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="value" fill="#8884d8">
                          {reportData.directionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color || (index === 0 ? '#8b5cf6' : '#f97316')} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="status" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Status Breakdown</CardTitle>
                <CardDescription>Detailed view of visit status distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData.statusData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="#8884d8">
                        {reportData.statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="distribution" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Person Level</CardTitle>
                  <CardDescription>Distribution by person level</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie
                          data={reportData.personLevelData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {reportData.personLevelData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Office Level</CardTitle>
                  <CardDescription>Distribution by office level</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={reportData.officeLevelData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="value" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="trends" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Visit Trends</CardTitle>
                <CardDescription>Monthly visit trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={reportData.trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="visits" stroke="#8884d8" fill="#8884d8" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  };

  const renderTable = () => {
    if (visitsLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      );
    }

    if (visits.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <Briefcase className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">No visits found</p>
          <p className="text-sm text-slate-400 dark:text-slate-500">Click "Create Visit" to add one</p>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-800">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-800/50">
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Type</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">MLA/Minister</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Visitor</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Date</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Location</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Status</TableHead>
              <TableHead className="text-right font-semibold text-slate-600 dark:text-slate-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visits.map((visit) => {
              const DirectionIcon = getDirectionIcon(visit.direction);
              return (
                <TableRow key={visit.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <TableCell>
                    <div>
                      <Badge variant="outline" className="text-xs border-slate-300 dark:border-slate-600">
                        {getVisitTypeLabel(visit.visit_type)}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <DirectionIcon className="h-3 w-3" />
                        {visit.direction === "incoming" ? "Incoming" : "Outgoing"}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">{visit.mla_name}</div>
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        <span className="text-xs bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                          {getPersonLevelLabel(visit.person_level)}
                        </span>
                        {visit.mla_constituency && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {visit.mla_constituency}
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {visit.visitor_name ? (
                      <div>
                        <div className="text-slate-700 dark:text-slate-300">{visit.visitor_name}</div>
                        {visit.visitor_phone && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {visit.visitor_phone}
                          </div>
                        )}
                        {visit.visitor_village && (
                          <div className="text-xs text-slate-400">{visit.visitor_village}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 text-sm">N/A</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-slate-700 dark:text-slate-300">
                      {formatDate(visit.visit_date)}
                    </div>
                    {visit.visit_time && (
                      <div className="text-xs text-slate-500 dark:text-slate-400">{formatTime(visit.visit_time)}</div>
                    )}
                    {visit.duration && (
                      <div className="text-xs text-slate-400 flex items-center gap-1">
                        <Timer className="h-3 w-3" />
                        {visit.duration}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-slate-700 dark:text-slate-300">{visit.location}</div>
                    {visit.venue && (
                      <div className="text-xs text-slate-400">{visit.venue}</div>
                    )}
                  </TableCell>
                  <TableCell>{renderStatusBadge(visit.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                        onClick={() => openViewDialog(visit)}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => openEditDialog(visit)}>
                            <Pencil className="h-4 w-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          {visit.status === "in_progress" && (
                            <DropdownMenuItem onClick={() => openResolutionDialog(visit)}>
                              <CheckCircle className="h-4 w-4 mr-2" /> Add Resolution
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          {visit.status !== "completed" && visit.status !== "rejected" && (
                            <>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(visit.id, "pending")}>
                                <ClockIcon className="h-4 w-4 mr-2" /> Mark Pending
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(visit.id, "in_progress")}>
                                <ClockArrowUp className="h-4 w-4 mr-2" /> Mark In Progress
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(visit.id, "resolved")}>
                                <CheckCircle className="h-4 w-4 mr-2" /> Mark Resolved
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(visit.id, "approved")}>
                                <BadgeCheck className="h-4 w-4 mr-2" /> Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(visit.id, "rejected")}>
                                <BadgeX className="h-4 w-4 mr-2" /> Reject
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(visit.id, "completed")}>
                                <Check className="h-4 w-4 mr-2" /> Complete
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          <DropdownMenuItem
                            className="text-red-600 focus:text-red-600"
                            onClick={() => openDeleteDialog(visit.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  };

  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <div className="space-y-4">
      {/* Stats */}
      {renderStatsCards()}

      {/* Charts Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold">📊 Analytics Dashboard</CardTitle>
            <CardDescription>Visual insights into your visit data</CardDescription>
          </div>
          <Button 
            variant="outline" 
            onClick={() => setIsReportDialogOpen(true)}
            className="gap-2"
          >
            <FileBarChart className="h-4 w-4" />
            Generate Report
          </Button>
        </CardHeader>
        <CardContent>
          {renderCharts()}
        </CardContent>
      </Card>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search visits by name, purpose, location..."
            value={visitSearch}
            onChange={(e) => setVisitSearch(e.target.value)}
            className="pl-9 h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            onKeyDown={(e) => e.key === "Enter" && fetchVisits()}
          />
        </div>
        <Select
          value={visitStatusFilter}
          onValueChange={(v) => setVisitStatusFilter(v || "")}
        >
          <SelectTrigger className="w-[140px] h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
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
          <SelectTrigger className="w-[180px] h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <SelectValue placeholder="Visit Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Types</SelectItem>
            <SelectItem value="CITIZEN_VISITED_MLA">Citizen → MLA</SelectItem>
            <SelectItem value="MLA_VISITED_CITIZEN">MLA → Citizen</SelectItem>
            <SelectItem value="CITIZEN_VISITED_MINISTER">Citizen → Minister</SelectItem>
            <SelectItem value="MINISTER_VISITED_CITIZEN">Minister → Citizen</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={visitDirectionFilter}
          onValueChange={(v) => setVisitDirectionFilter(v || "")}
        >
          <SelectTrigger className="w-[140px] h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <SelectValue placeholder="Direction" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="incoming">Incoming</SelectItem>
            <SelectItem value="outgoing">Outgoing</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={visitPersonLevelFilter}
          onValueChange={(v) => setVisitPersonLevelFilter(v || "")}
        >
          <SelectTrigger className="w-[140px] h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <SelectValue placeholder="Person Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="MLA">MLA</SelectItem>
            <SelectItem value="MP">MP</SelectItem>
            <SelectItem value="MINISTER">Minister</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={visitOfficeLevelFilter}
          onValueChange={(v) => setVisitOfficeLevelFilter(v || "")}
        >
          <SelectTrigger className="w-[140px] h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <SelectValue placeholder="Office Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="VIDHAN_SABHA">Vidhan Sabha</SelectItem>
            <SelectItem value="LOK_SABHA">Lok Sabha</SelectItem>
            <SelectItem value="STATE">State</SelectItem>
            <SelectItem value="PARLIAMENT">Parliament</SelectItem>
          </SelectContent>
        </Select>
        <Button 
          variant="outline" 
          onClick={() => {
            setVisitPage(1);
            fetchVisits();
          }} 
          className="h-10 border-slate-200 dark:border-slate-700"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
        <Button 
          onClick={openCreateDialog} 
          className="h-10 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Visit
        </Button>
      </div>

      {/* Table */}
      {renderTable()}

      {/* Pagination */}
      {visitsTotal > visitsPerPage && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing {(visitPage - 1) * visitsPerPage + 1} to{" "}
            {Math.min(visitPage * visitsPerPage, visitsTotal)} of {visitsTotal}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={visitPage === 1}
              onClick={() => setVisitPage((p) => p - 1)}
              className="border-slate-200 dark:border-slate-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={visitPage * visitsPerPage >= visitsTotal}
              onClick={() => setVisitPage((p) => p + 1)}
              className="border-slate-200 dark:border-slate-700"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ============================================================
          REPORT DIALOG
          ============================================================ */}
      <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <FileBarChart className="h-5 w-5 text-blue-600" />
              Generate Report
            </DialogTitle>
            <DialogDescription>
              Download a comprehensive report of all visits with charts and analytics.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                <FileText className="h-5 w-5" />
                <span className="font-medium">Report Summary</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-500">Total Visits:</span>
                  <span className="font-semibold ml-2">{visitsStats?.total_visits || 0}</span>
                </div>
                <div>
                  <span className="text-slate-500">Completion Rate:</span>
                  <span className="font-semibold ml-2">
                    {visitsStats?.total_visits 
                      ? Math.round(((visitsStats.completed + visitsStats.resolved + visitsStats.approved) / visitsStats.total_visits) * 100)
                      : 0}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Pending:</span>
                  <span className="font-semibold ml-2">{visitsStats?.pending || 0}</span>
                </div>
                <div>
                  <span className="text-slate-500">In Progress:</span>
                  <span className="font-semibold ml-2">{visitsStats?.in_progress || 0}</span>
                </div>
                <div>
                  <span className="text-slate-500">First Visits:</span>
                  <span className="font-semibold ml-2">{visitsStats?.first_visits || 0}</span>
                </div>
                <div>
                  <span className="text-slate-500">Multiple Visits:</span>
                  <span className="font-semibold ml-2">{visitsStats?.multiple_visits || 0}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Label className="text-sm font-medium">Report Format</Label>
              <Badge variant="outline" className="text-xs">HTML</Badge>
              <Badge variant="outline" className="text-xs">Printable</Badge>
            </div>

            <div className="text-sm text-slate-500">
              The report includes:
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Summary statistics and KPIs</li>
                <li>Status distribution charts</li>
                <li>Direction analysis (Incoming/Outgoing)</li>
                <li>Person level and office level distribution</li>
                <li>Visit type breakdown</li>
                <li>Recent visits list</li>
                <li>Monthly trends</li>
              </ul>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={closeReportDialog}>Cancel</Button>
            <Button onClick={downloadReport} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Download className="h-4 w-4 mr-2" />
              Download Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          CREATE DIALOG
          ============================================================ */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Plus className="h-5 w-5 text-blue-600" />
              Create New Visit
            </DialogTitle>
            <DialogDescription>
              Enter the visit details below. All fields marked with * are required.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_type" className="text-sm font-medium">Visit Type *</Label>
                <Select
                  value={visitFormData.visit_type || ""}
                  onValueChange={(v) => setVisitFormData({...visitFormData, visit_type: v as any})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select visit type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CITIZEN_VISITED_MLA">Citizen → MLA</SelectItem>
                    <SelectItem value="MLA_VISITED_CITIZEN">MLA → Citizen</SelectItem>
                    <SelectItem value="CITIZEN_VISITED_MINISTER">Citizen → Minister</SelectItem>
                    <SelectItem value="MINISTER_VISITED_CITIZEN">Minister → Citizen</SelectItem>
                  </SelectContent>
                </Select>
                {visitFormErrors.visit_type && (
                  <p className="text-xs text-red-500">{visitFormErrors.visit_type}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="direction" className="text-sm font-medium">Direction *</Label>
                <Select
                  value={visitFormData.direction || ""}
                  onValueChange={(v) => setVisitFormData({...visitFormData, direction: v as any})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select direction" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="incoming">Incoming</SelectItem>
                    <SelectItem value="outgoing">Outgoing</SelectItem>
                  </SelectContent>
                </Select>
                {visitFormErrors.direction && (
                  <p className="text-xs text-red-500">{visitFormErrors.direction}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="person_level" className="text-sm font-medium">Person Level *</Label>
                <Select
                  value={visitFormData.person_level || "MLA"}
                  onValueChange={(v) => setVisitFormData({...visitFormData, person_level: v as any})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select person level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MLA">MLA</SelectItem>
                    <SelectItem value="MP">MP</SelectItem>
                    <SelectItem value="MINISTER">Minister</SelectItem>
                  </SelectContent>
                </Select>
                {visitFormErrors.person_level && (
                  <p className="text-xs text-red-500">{visitFormErrors.person_level}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="office_level" className="text-sm font-medium">Office Level *</Label>
                <Select
                  value={visitFormData.office_level || "VIDHAN_SABHA"}
                  onValueChange={(v) => setVisitFormData({...visitFormData, office_level: v as any})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select office level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VIDHAN_SABHA">Vidhan Sabha</SelectItem>
                    <SelectItem value="LOK_SABHA">Lok Sabha</SelectItem>
                    <SelectItem value="STATE">State</SelectItem>
                    <SelectItem value="PARLIAMENT">Parliament</SelectItem>
                  </SelectContent>
                </Select>
                {visitFormErrors.office_level && (
                  <p className="text-xs text-red-500">{visitFormErrors.office_level}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_date" className="text-sm font-medium">Visit Date *</Label>
                <Input
                  id="visit_date"
                  type="date"
                  value={visitFormData.visit_date || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, visit_date: e.target.value})}
                  className="h-10"
                />
                {visitFormErrors.visit_date && (
                  <p className="text-xs text-red-500">{visitFormErrors.visit_date}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit_time" className="text-sm font-medium">Visit Time</Label>
                <Input
                  id="visit_time"
                  type="time"
                  value={visitFormData.visit_time || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, visit_time: e.target.value})}
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location" className="text-sm font-medium">Location *</Label>
                <Input
                  id="location"
                  value={visitFormData.location || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, location: e.target.value})}
                  placeholder="Enter location"
                  className="h-10"
                />
                {visitFormErrors.location && (
                  <p className="text-xs text-red-500">{visitFormErrors.location}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="venue" className="text-sm font-medium">Venue</Label>
                <Input
                  id="venue"
                  value={visitFormData.venue || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, venue: e.target.value})}
                  placeholder="Enter venue"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mla_name" className="text-sm font-medium">MLA/Minister Name *</Label>
              <Input
                id="mla_name"
                value={visitFormData.mla_name || ""}
                onChange={(e) => setVisitFormData({...visitFormData, mla_name: e.target.value})}
                placeholder="Enter MLA/Minister name"
                className="h-10"
              />
              {visitFormErrors.mla_name && (
                <p className="text-xs text-red-500">{visitFormErrors.mla_name}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="mla_constituency" className="text-sm font-medium">Constituency</Label>
                <Input
                  id="mla_constituency"
                  value={visitFormData.mla_constituency || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, mla_constituency: e.target.value})}
                  placeholder="Enter constituency"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mla_role" className="text-sm font-medium">Role</Label>
                <Input
                  id="mla_role"
                  value={visitFormData.mla_role || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, mla_role: e.target.value})}
                  placeholder="Enter role"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Visitor Information</Label>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Visitor Name"
                  value={visitFormData.visitor_name || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, visitor_name: e.target.value})}
                  className="h-10"
                />
                <Input
                  placeholder="Visitor Phone"
                  value={visitFormData.visitor_phone || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, visitor_phone: e.target.value})}
                  className="h-10"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Visitor Village"
                  value={visitFormData.visitor_village || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, visitor_village: e.target.value})}
                  className="h-10"
                />
                <Input
                  placeholder="Visitor District"
                  value={visitFormData.visitor_district || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, visitor_district: e.target.value})}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose" className="text-sm font-medium">Purpose *</Label>
              <Textarea
                id="purpose"
                value={visitFormData.purpose || ""}
                onChange={(e) => setVisitFormData({...visitFormData, purpose: e.target.value})}
                placeholder="Enter purpose of visit"
                rows={2}
                className="resize-none"
              />
              {visitFormErrors.purpose && (
                <p className="text-xs text-red-500">{visitFormErrors.purpose}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks" className="text-sm font-medium">Remarks</Label>
              <Textarea
                id="remarks"
                value={visitFormData.remarks || ""}
                onChange={(e) => setVisitFormData({...visitFormData, remarks: e.target.value})}
                placeholder="Enter any remarks"
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-medium">Status</Label>
                <Select
                  value={visitFormData.status || "scheduled"}
                  onValueChange={(v) => setVisitFormData({...visitFormData, status: v as any})}
                >
                  <SelectTrigger className="h-10">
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
                <Label htmlFor="follow_up_date" className="text-sm font-medium">Follow-up Date</Label>
                <Input
                  id="follow_up_date"
                  type="date"
                  value={visitFormData.follow_up_date || ""}
                  onChange={(e) => setVisitFormData({...visitFormData, follow_up_date: e.target.value})}
                  className="h-10"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeCreateDialog}>Cancel</Button>
            <Button onClick={handleCreate} disabled={visitSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
              {visitSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
              Create Visit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          VIEW DIALOG
          ============================================================ */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600" />
              Visit Details
            </DialogTitle>
            <DialogDescription>
              Complete information about the visit.
            </DialogDescription>
          </DialogHeader>

          {viewingVisit && (
            <div className="space-y-4 py-4">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {getVisitTypeLabel(viewingVisit.visit_type)}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      {renderStatusBadge(viewingVisit.status)}
                      <Badge variant="outline" className="text-xs">
                        {viewingVisit.direction === "incoming" ? "← Incoming" : "→ Outgoing"}
                      </Badge>
                      {viewingVisit.is_first_visit ? (
                        <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-xs">
                          First Visit
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          #{viewingVisit.visitor_frequency_count} visits
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Created</div>
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {formatDateTime(viewingVisit.created_at)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Date</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {formatDate(viewingVisit.visit_date)}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Time</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {viewingVisit.visit_time ? formatTime(viewingVisit.visit_time) : "N/A"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Location</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {viewingVisit.location}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Venue</Label>
                  <div className="text-sm text-slate-700 dark:text-slate-300">
                    {viewingVisit.venue || "N/A"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Person Level</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {getPersonLevelLabel(viewingVisit.person_level)}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Office Level</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {getOfficeLevelLabel(viewingVisit.office_level)}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-slate-500">MLA/Minister</Label>
                <div className="text-sm text-slate-900 dark:text-white p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                  <div className="font-medium">{viewingVisit.mla_name}</div>
                  {viewingVisit.mla_constituency && (
                    <div className="text-xs text-slate-500">{viewingVisit.mla_constituency}</div>
                  )}
                  {viewingVisit.mla_role && (
                    <div className="text-xs text-slate-400">{viewingVisit.mla_role}</div>
                  )}
                </div>
              </div>

              {viewingVisit.visitor_name && (
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Visitor</Label>
                  <div className="text-sm text-slate-900 dark:text-white p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                    <div className="font-medium">{viewingVisit.visitor_name}</div>
                    {viewingVisit.visitor_phone && (
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {viewingVisit.visitor_phone}
                      </div>
                    )}
                    {viewingVisit.visitor_village && (
                      <div className="text-xs text-slate-400">{viewingVisit.visitor_village}</div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Purpose</Label>
                <div className="text-sm text-slate-900 dark:text-white p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                  {viewingVisit.purpose}
                </div>
              </div>

              {viewingVisit.resolution && (
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Resolution</Label>
                  <div className="text-sm text-slate-900 dark:text-white p-2 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-700">
                    {viewingVisit.resolution}
                  </div>
                </div>
              )}

              {viewingVisit.follow_up_date && (
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Follow-up Date</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {formatDate(viewingVisit.follow_up_date)}
                  </div>
                </div>
              )}

              {viewingVisit.team_members && viewingVisit.team_members.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Team Members</Label>
                  <div className="space-y-1">
                    {viewingVisit.team_members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between text-sm p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                        <div>
                          <span className="font-medium text-slate-900 dark:text-white">{member.member_name}</span>
                          {member.member_role && (
                            <span className="text-xs text-slate-500 ml-2">{member.member_role}</span>
                          )}
                        </div>
                        {member.is_lead && (
                          <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                            Lead
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex-wrap gap-2">
            {viewingVisit && (
              <>
                <Button variant="outline" onClick={() => {
                  closeViewDialog();
                  openEditDialog(viewingVisit);
                }}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                {viewingVisit.status === "in_progress" && (
                  <Button variant="outline" onClick={() => {
                    closeViewDialog();
                    openResolutionDialog(viewingVisit);
                  }}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Add Resolution
                  </Button>
                )}
              </>
            )}
            <Button variant="outline" onClick={closeViewDialog}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          RESOLUTION DIALOG
          ============================================================ */}
      <Dialog open={isResolutionDialogOpen} onOpenChange={setIsResolutionDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Add Resolution
            </DialogTitle>
            <DialogDescription>
              Add resolution details for this visit.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="resolution" className="text-sm font-medium">Resolution *</Label>
              <Textarea
                id="resolution"
                value={visitResolutionData.resolution}
                onChange={(e) => setVisitResolutionData({...visitResolutionData, resolution: e.target.value})}
                placeholder="Enter resolution details..."
                rows={4}
                className="resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="resolution_status" className="text-sm font-medium">Status</Label>
              <Select
                value={visitResolutionData.status}
                onValueChange={(v) => setVisitResolutionData({...visitResolutionData, status: v || "resolved"})}
              >
                <SelectTrigger className="h-10">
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
            <Button variant="outline" onClick={closeResolutionDialog}>Cancel</Button>
            <Button onClick={handleResolution} className="bg-green-600 hover:bg-green-700 text-white">
              <CheckCircle className="h-4 w-4 mr-2" />
              Save Resolution
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          DELETE DIALOG
          ============================================================ */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Delete Visit
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this visit? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={closeDeleteDialog}>Cancel</Button>
            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default VisitsModule;