"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  MapPin,
  Filter,
  X,
  Eye,
  MessageSquare,
  ThumbsUp,
  UserCheck,
  Check,
  Loader2,
  WifiOff,
  Building,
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
import { clientsAPI, issuesAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface Issue {
  id: string;
  client_id: string;
  title: string;
  description: string;
  category: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status:
    | "PENDING"
    | "ASSIGNED"
    | "IN_PROGRESS"
    | "RESOLVED"
    | "REJECTED"
    | "CLOSED";
  location: string;
  latitude: number;
  longitude: number;
  citizen_name: string;
  citizen_phone: string;
  citizen_email: string;
  citizen_address: string;
  attachments: string;
  assigned_to: string;
  assigned_to_name: string;
  created_by: string;
  created_by_name: string;
  follow_up_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Stats {
  total_issues: number;
  status_breakdown: Record<string, number>;
  category_breakdown: Record<string, number>;
  priority_breakdown: Record<string, number>;
}

// ============================================
// 📋 ZOD VALIDATION SCHEMA
// ============================================

const issueSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  priority: z.string().min(1, "Priority is required"),
  location: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  citizen_name: z.string().optional(),
  citizen_phone: z.string().optional(),
  citizen_email: z.string().optional(),
  citizen_address: z.string().optional(),
  attachments: z.string().optional(),
  client_id: z.string().min(1, "Please select a client"),
});

type IssueFormData = z.infer<typeof issueSchema>;

// ============================================
// 🦴 SKELETON LOADING
// ============================================

const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
      {[...Array(6)].map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="h-8 w-12 bg-slate-200 dark:bg-slate-700 rounded mx-auto animate-pulse" />
            <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded mx-auto mt-1 animate-pulse" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

const TableSkeleton = ({ rows = 5 }: { rows?: number }) => {
  return (
    <TableBody>
      {Array.from({ length: rows }).map((_, index) => (
        <TableRow key={index}>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="h-4 w-6 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.1 }}
              className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
              className="h-4 w-8 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell className="text-right">
            <div className="flex justify-end gap-1">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: 0.1 * i,
                  }}
                  className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded"
                />
              ))}
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function IssuesManagement() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedPriority, setSelectedPriority] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [retryCount, setRetryCount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  const [assignData, setAssignData] = useState({
    assigned_to: "",
    notes: "",
  });

  const [resolveData, setResolveData] = useState({
    resolved_notes: "",
    feedback: "",
    feedback_rating: 0,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ============================================
  // 📋 REACT HOOK FORM WITH ZOD
  // ============================================

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<IssueFormData>({
    resolver: zodResolver(issueSchema) as any,
    defaultValues: {
      title: "",
      description: "",
      category: "",
      priority: "MEDIUM",
      location: "",
      latitude: 0,
      longitude: 0,
      citizen_name: "",
      citizen_phone: "",
      citizen_email: "",
      citizen_address: "",
      attachments: "",
      client_id: "",
    },
  });

  const formData = watch();

  // ============================================
  // 📋 CATEGORIES & CONSTANTS
  // ============================================

  const categories = [
    "WATER",
    "ROADS",
    "ELECTRICITY",
    "DRAINAGE",
    "SCHOOLS",
    "HOSPITALS",
    "PENSION",
    "RATION",
    "PMAY",
    "EMPLOYMENT",
    "LAW_ORDER",
    "OTHER",
  ];

  const priorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];
  const statuses = [
    "PENDING",
    "ASSIGNED",
    "IN_PROGRESS",
    "RESOLVED",
    "REJECTED",
    "CLOSED",
  ];

  // ============================================
  // 📡 API CALLS
  // ============================================

  const fetchClients = useCallback(async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
      if (response.items?.length > 0 && !selectedClientId) {
        setSelectedClientId(response.items[0].id);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Failed to Load Clients", {
        description: "Could not load clients list.",
      });
    }
  }, [selectedClientId]);

  const fetchStats = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      const response = await issuesAPI.getStats(selectedClientId);
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  }, [selectedClientId]);

  const fetchIssues = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      setLoading(true);
      setError(null);
      const params: any = {
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        is_active: true,
      };

      if (selectedClientId) params.client_id = selectedClientId;
      if (selectedStatus) params.status = selectedStatus;
      if (selectedPriority) params.priority = selectedPriority;
      if (selectedCategory) params.category = selectedCategory;
      if (searchTerm) params.search = searchTerm;

      const response = await issuesAPI.getAll(params);
      setIssues(response || []);
      setTotalItems(response?.length || 0);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching issues:", error);

      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError(
          "🚨 Cannot connect to server. Please check if the backend server is running.",
        );
        toast.error("Network Error", {
          description: "Cannot connect to server. Please check your network.",
        });
      } else if (error.response?.status === 401) {
        setError("🔒 Session expired. Please login again.");
        toast.error("Session Expired", {
          description: "Please login again to continue.",
        });
      } else if (error.response?.status === 500) {
        setError("⚠️ Server error. Please try again later.");
        toast.error("Server Error", {
          description: "Please try again later.",
        });
      } else {
        setError("❌ Failed to load issues. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load issues. Please refresh.",
        });
      }

      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, [
    selectedClientId,
    selectedStatus,
    selectedPriority,
    selectedCategory,
    currentPage,
    searchTerm,
  ]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (selectedClientId) {
      fetchStats();
      fetchIssues();
    }
  }, [
    selectedClientId,
    selectedStatus,
    selectedPriority,
    selectedCategory,
    currentPage,
    searchTerm,
    fetchStats,
    fetchIssues,
  ]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchIssues();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchIssues]);

  // ============================================
  // ✏️ CRUD OPERATIONS
  // ============================================

  const onSubmit = async (data: IssueFormData) => {
    setIsSubmitting(true);

    try {
      if (editingIssue) {
        await issuesAPI.update(editingIssue.id, data);
        toast.success("Updated Successfully", {
          description: `${data.title} has been updated.`,
        });
      } else {
        await issuesAPI.create(data);
        toast.success("Created Successfully", {
          description: `${data.title} has been added.`,
        });
      }
      await fetchIssues();
      await fetchStats();
      closeDialog();
    } catch (error) {
      console.error("Error saving issue:", error);
      toast.error("Operation Failed", {
        description: "Could not save issue. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await issuesAPI.delete(deletingId);
      toast.success("Deleted Successfully", {
        description: "Issue has been deleted.",
      });
      await fetchIssues();
      await fetchStats();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting issue:", error);
      toast.error("Delete Failed", {
        description: "Could not delete issue. Please try again.",
      });
    }
  };

  const handleAssign = async () => {
    if (!selectedIssueId || !assignData.assigned_to) return;

    try {
      await issuesAPI.assign(
        selectedIssueId,
        assignData.assigned_to,
        assignData.notes,
      );
      toast.success("Assigned Successfully", {
        description: "Issue has been assigned.",
      });
      await fetchIssues();
      await fetchStats();
      setIsAssignDialogOpen(false);
      setSelectedIssueId(null);
      setAssignData({ assigned_to: "", notes: "" });
    } catch (error) {
      console.error("Error assigning issue:", error);
      toast.error("Assign Failed", {
        description: "Could not assign issue. Please try again.",
      });
    }
  };

  const handleResolve = async () => {
    if (!selectedIssueId) return;

    try {
      await issuesAPI.resolve(
        selectedIssueId,
        resolveData.resolved_notes,
        resolveData.feedback,
        resolveData.feedback_rating,
      );
      toast.success("Resolved Successfully", {
        description: "Issue has been marked as resolved.",
      });
      await fetchIssues();
      await fetchStats();
      setIsResolveDialogOpen(false);
      setSelectedIssueId(null);
      setResolveData({ resolved_notes: "", feedback: "", feedback_rating: 0 });
    } catch (error) {
      console.error("Error resolving issue:", error);
      toast.error("Resolve Failed", {
        description: "Could not resolve issue. Please try again.",
      });
    }
  };

  // ============================================
  // 📱 DIALOG HANDLERS
  // ============================================

  const openCreateDialog = () => {
    setEditingIssue(null);
    reset({
      title: "",
      description: "",
      category: "",
      priority: "MEDIUM",
      location: "",
      latitude: 0,
      longitude: 0,
      citizen_name: "",
      citizen_phone: "",
      citizen_email: "",
      citizen_address: "",
      attachments: "",
      client_id: selectedClientId || "",
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (issue: Issue) => {
    setEditingIssue(issue);
    reset({
      title: issue.title,
      description: issue.description || "",
      category: issue.category,
      priority: issue.priority,
      location: issue.location || "",
      latitude: issue.latitude || 0,
      longitude: issue.longitude || 0,
      citizen_name: issue.citizen_name || "",
      citizen_phone: issue.citizen_phone || "",
      citizen_email: issue.citizen_email || "",
      citizen_address: issue.citizen_address || "",
      attachments: issue.attachments || "",
      client_id: issue.client_id,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingIssue(null);
    reset({
      title: "",
      description: "",
      category: "",
      priority: "MEDIUM",
      location: "",
      latitude: 0,
      longitude: 0,
      citizen_name: "",
      citizen_phone: "",
      citizen_email: "",
      citizen_address: "",
      attachments: "",
      client_id: "",
    });
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  const openAssignDialog = (id: string) => {
    setSelectedIssueId(id);
    setAssignData({ assigned_to: "", notes: "" });
    setIsAssignDialogOpen(true);
  };

  const openResolveDialog = (id: string) => {
    setSelectedIssueId(id);
    setResolveData({ resolved_notes: "", feedback: "", feedback_rating: 0 });
    setIsResolveDialogOpen(true);
  };

  const clearFilters = () => {
    setSelectedClientId("");
    setSelectedStatus("");
    setSelectedPriority("");
    setSelectedCategory("");
    setSearchTerm("");
    setCurrentPage(1);
  };

  // ============================================
  // 🔍 BADGE HELPERS
  // ============================================

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING:
        "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
      ASSIGNED:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      IN_PROGRESS:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      RESOLVED:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      CLOSED:
        "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400",
    };
    return <Badge className={styles[status] || ""}>{status}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const styles: Record<string, string> = {
      LOW: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400",
      MEDIUM:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      HIGH: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
      URGENT: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    };
    return <Badge className={styles[priority] || ""}>{priority}</Badge>;
  };

  // ============================================
  // 📊 CALCULATE TOTAL PAGES
  // ============================================

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ============================================
  // 🖥️ RENDER
  // ============================================

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Issues & Grievance
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage citizen complaints and grievances
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-slate-400" />
            <Select
              value={selectedClientId || ""}
              onValueChange={(value: string | null) => {
                if (value) {
                  setSelectedClientId(value);
                  setCurrentPage(1);
                }
              }}
            >
              <SelectTrigger className="h-10 min-w-[200px] cursor-pointer">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem
                    key={client.id}
                    value={client.id}
                    className="cursor-pointer"
                  >
                    {client.client_name} ({client.client_code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={openCreateDialog}
            className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Issue
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              fetchIssues();
              fetchStats();
            }}
            className="h-10 cursor-pointer"
            disabled={loading}
          >
            <RefreshCw
              className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* ===== ERROR BANNER ===== */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 flex items-start gap-3"
          >
            <WifiOff className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              {retryCount < 3 && (
                <p className="text-xs text-red-500/70 mt-1">
                  Retrying in {3 - retryCount} seconds...
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchIssues()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== STATS CARDS ===== */}
      {loading && !stats ? (
        <StatsSkeleton />
      ) : stats ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {stats.total_issues}
              </p>
              <p className="text-xs text-slate-500">Total</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">
                {stats.status_breakdown?.PENDING || 0}
              </p>
              <p className="text-xs text-slate-500">Pending</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {stats.status_breakdown?.ASSIGNED || 0}
              </p>
              <p className="text-xs text-slate-500">Assigned</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">
                {stats.status_breakdown?.IN_PROGRESS || 0}
              </p>
              <p className="text-xs text-slate-500">In Progress</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">
                {stats.status_breakdown?.RESOLVED || 0}
              </p>
              <p className="text-xs text-slate-500">Resolved</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-600">
                {stats.status_breakdown?.REJECTED || 0}
              </p>
              <p className="text-xs text-slate-500">Rejected</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* ===== FILTERS ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <Label
                htmlFor="status"
                className="text-sm font-medium cursor-pointer"
              >
                Status
              </Label>
              <Select
                value={selectedStatus}
                onValueChange={(value: string | null) => {
                  setSelectedStatus(value ?? "");
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-9 mt-1 cursor-pointer">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" className="cursor-pointer">
                    All Status
                  </SelectItem>
                  {statuses.map((s) => (
                    <SelectItem key={s} value={s} className="cursor-pointer">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label
                htmlFor="priority"
                className="text-sm font-medium cursor-pointer"
              >
                Priority
              </Label>
              <Select
                value={selectedPriority}
                onValueChange={(value: string | null) => {
                  setSelectedPriority(value ?? "");
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-9 mt-1 cursor-pointer">
                  <SelectValue placeholder="All Priorities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" className="cursor-pointer">
                    All Priorities
                  </SelectItem>
                  {priorities.map((p) => (
                    <SelectItem key={p} value={p} className="cursor-pointer">
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label
                htmlFor="category"
                className="text-sm font-medium cursor-pointer"
              >
                Category
              </Label>
              <Select
                value={selectedCategory}
                onValueChange={(value: string | null) => {
                  setSelectedCategory(value ?? "");
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-9 mt-1 cursor-pointer">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" className="cursor-pointer">
                    All Categories
                  </SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c} className="cursor-pointer">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label
                htmlFor="search"
                className="text-sm font-medium cursor-pointer"
              >
                Search
              </Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="search"
                  placeholder="Search by title..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-9 pr-10 h-9"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setCurrentPage(1);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-end">
              {(selectedClientId ||
                selectedStatus ||
                selectedPriority ||
                selectedCategory ||
                searchTerm) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-9 cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                <TableHead className="w-12 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  S.No.
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Title
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Category
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Priority
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Citizen
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Created By
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Follow-ups
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            {loading ? (
              <TableSkeleton rows={5} />
            ) : issues.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-slate-500"
                  >
                    {error
                      ? "Unable to load data"
                      : "No issues found. Click 'Add Issue' to create one."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {issues.map((issue, index) => (
                    <motion.tr
                      key={issue.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <TableCell className="text-sm text-slate-500">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white max-w-[150px] truncate">
                        {issue.title}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{issue.category}</Badge>
                      </TableCell>
                      <TableCell>{getPriorityBadge(issue.priority)}</TableCell>
                      <TableCell>{getStatusBadge(issue.status)}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {issue.citizen_name || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {issue.created_by_name || "-"}
                      </TableCell>
                      <TableCell className="text-center text-slate-600 dark:text-slate-300">
                        {issue.follow_up_count || 0}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(issue)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {issue.status === "PENDING" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openAssignDialog(issue.id)}
                              className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-950/30 cursor-pointer"
                              title="Assign"
                            >
                              <UserCheck className="h-4 w-4" />
                            </Button>
                          )}
                          {issue.status !== "RESOLVED" &&
                            issue.status !== "CLOSED" &&
                            issue.status !== "REJECTED" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openResolveDialog(issue.id)}
                                className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/30 cursor-pointer"
                                title="Resolve"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(issue.id)}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            )}
          </Table>
        </CardContent>
      </Card>

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && !loading && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}{" "}
            entries
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ===== ADD/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingIssue ? "Edit Issue" : "Add Issue"}
            </DialogTitle>
            <DialogDescription>
              {editingIssue
                ? "Update the issue details below."
                : "Fill in the details to create a new issue."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              {/* Client - Disabled */}
              <div className="space-y-2">
                <Label className="cursor-pointer">Client</Label>
                <Input
                  value={selectedClient?.client_name || "Select a client first"}
                  disabled
                  className="bg-slate-50 dark:bg-slate-800 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="title" className="cursor-pointer">
                  Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="Enter issue title..."
                  className={errors.title ? "border-red-500" : ""}
                  {...register("title")}
                />
                {errors.title && (
                  <p className="text-sm text-red-500">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="cursor-pointer">
                  Description
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe the issue in detail..."
                  rows={3}
                  {...register("description")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category" className="cursor-pointer">
                    Category <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.category || ""}
                    onValueChange={(value: string | null) =>
                      setValue("category", value ?? "")
                    }
                  >
                    <SelectTrigger
                      className={errors.category ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem
                          key={c}
                          value={c}
                          className="cursor-pointer"
                        >
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-sm text-red-500">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority" className="cursor-pointer">
                    Priority <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.priority || "MEDIUM"}
                    onValueChange={(value: string | null) =>
                      setValue("priority", value ?? "MEDIUM")
                    }
                  >
                    <SelectTrigger
                      className={errors.priority ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      {priorities.map((p) => (
                        <SelectItem
                          key={p}
                          value={p}
                          className="cursor-pointer"
                        >
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.priority && (
                    <p className="text-sm text-red-500">
                      {errors.priority.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="cursor-pointer">
                  Location
                </Label>
                <Input
                  id="location"
                  placeholder="Location address"
                  {...register("location")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="citizen_name" className="cursor-pointer">
                    Citizen Name
                  </Label>
                  <Input
                    id="citizen_name"
                    placeholder="Name of complainant"
                    {...register("citizen_name")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="citizen_phone" className="cursor-pointer">
                    Citizen Phone
                  </Label>
                  <Input
                    id="citizen_phone"
                    placeholder="Phone number"
                    {...register("citizen_phone")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="citizen_email" className="cursor-pointer">
                  Citizen Email
                </Label>
                <Input
                  id="citizen_email"
                  type="email"
                  placeholder="Email address"
                  {...register("citizen_email")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="citizen_address" className="cursor-pointer">
                  Citizen Address
                </Label>
                <Input
                  id="citizen_address"
                  placeholder="Address"
                  {...register("citizen_address")}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeDialog}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-red-600 hover:bg-red-700 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {editingIssue ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingIssue ? "Update" : "Create"}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Issue</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this issue?
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This action can be undone (soft delete).
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="cursor-pointer"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== ASSIGN DIALOG ===== */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Assign Issue</DialogTitle>
            <DialogDescription>
              Assign this issue to a user for resolution.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="assigned_to" className="cursor-pointer">
                Assign To <span className="text-red-500">*</span>
              </Label>
              <Input
                id="assigned_to"
                placeholder="User ID or name"
                value={assignData.assigned_to}
                onChange={(e) =>
                  setAssignData({ ...assignData, assigned_to: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="assign_notes" className="cursor-pointer">
                Notes
              </Label>
              <Textarea
                id="assign_notes"
                placeholder="Additional notes..."
                value={assignData.notes}
                onChange={(e) =>
                  setAssignData({ ...assignData, notes: e.target.value })
                }
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAssignDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              disabled={!assignData.assigned_to}
              className="bg-purple-600 hover:bg-purple-700 cursor-pointer"
            >
              <UserCheck className="h-4 w-4 mr-2" />
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== RESOLVE DIALOG ===== */}
      <Dialog open={isResolveDialogOpen} onOpenChange={setIsResolveDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Resolve Issue</DialogTitle>
            <DialogDescription>Mark this issue as resolved.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="resolved_notes" className="cursor-pointer">
                Resolution Notes <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="resolved_notes"
                placeholder="How was this issue resolved?"
                value={resolveData.resolved_notes}
                onChange={(e) =>
                  setResolveData({
                    ...resolveData,
                    resolved_notes: e.target.value,
                  })
                }
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="feedback" className="cursor-pointer">
                Feedback
              </Label>
              <Textarea
                id="feedback"
                placeholder="Citizen feedback..."
                value={resolveData.feedback}
                onChange={(e) =>
                  setResolveData({ ...resolveData, feedback: e.target.value })
                }
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="feedback_rating" className="cursor-pointer">
                Rating (1-5)
              </Label>
              <Input
                id="feedback_rating"
                type="number"
                min="1"
                max="5"
                placeholder="1-5"
                value={resolveData.feedback_rating}
                onChange={(e) =>
                  setResolveData({
                    ...resolveData,
                    feedback_rating: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsResolveDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleResolve}
              disabled={!resolveData.resolved_notes}
              className="bg-green-600 hover:bg-green-700 cursor-pointer"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Resolve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
