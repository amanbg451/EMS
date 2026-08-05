"use client";

import { useState, useEffect } from "react";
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
import { clientsAPI, issuesAPI } from "@/app/services/api";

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
  status: "PENDING" | "ASSIGNED" | "IN_PROGRESS" | "RESOLVED" | "REJECTED" | "CLOSED";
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
// 🖥️ MAIN COMPONENT
// ============================================

export default function IssuesManagement() {
  // ========== STATE ==========
  const [issues, setIssues] = useState<Issue[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedPriority, setSelectedPriority] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  // Form data
  const [formData, setFormData] = useState({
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

  // Assign form
  const [assignData, setAssignData] = useState({
    assigned_to: "",
    notes: "",
  });

  // Resolve form
  const [resolveData, setResolveData] = useState({
    resolved_notes: "",
    feedback: "",
    feedback_rating: 0,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // ========== CATEGORIES ==========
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

  const statuses = ["PENDING", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "REJECTED", "CLOSED"];

  // ========== API CALLS ==========

  const fetchClients = async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
      if (response.items?.length > 0 && !selectedClientId) {
        setSelectedClientId(response.items[0].id);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await issuesAPI.getStats(selectedClientId || undefined);
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchIssues = async () => {
    try {
      setLoading(true);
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
    } catch (error) {
      console.error("Error fetching issues:", error);
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchStats();
      fetchIssues();
    }
  }, [selectedClientId, selectedStatus, selectedPriority, selectedCategory, currentPage, searchTerm]);

  // ========== CRUD OPERATIONS ==========

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    if (!formData.client_id) errors.client_id = "Please select a client";
    if (!formData.category) errors.category = "Category is required";
    if (!formData.priority) errors.priority = "Priority is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingIssue) {
        await issuesAPI.update(editingIssue.id, formData);
      } else {
        await issuesAPI.create(formData);
      }
      await fetchIssues();
      await fetchStats();
      closeDialog();
    } catch (error) {
      console.error("Error saving issue:", error);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await issuesAPI.delete(deletingId);
      await fetchIssues();
      await fetchStats();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting issue:", error);
    }
  };

  const handleAssign = async () => {
    if (!selectedIssueId || !assignData.assigned_to) return;
    try {
      await issuesAPI.assign(selectedIssueId, assignData.assigned_to, assignData.notes);
      await fetchIssues();
      await fetchStats();
      setIsAssignDialogOpen(false);
      setSelectedIssueId(null);
      setAssignData({ assigned_to: "", notes: "" });
    } catch (error) {
      console.error("Error assigning issue:", error);
    }
  };

  const handleResolve = async () => {
    if (!selectedIssueId) return;
    try {
      await issuesAPI.resolve(
        selectedIssueId,
        resolveData.resolved_notes,
        resolveData.feedback,
        resolveData.feedback_rating
      );
      await fetchIssues();
      await fetchStats();
      setIsResolveDialogOpen(false);
      setSelectedIssueId(null);
      setResolveData({ resolved_notes: "", feedback: "", feedback_rating: 0 });
    } catch (error) {
      console.error("Error resolving issue:", error);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingIssue(null);
    setFormData({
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
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (issue: Issue) => {
    setEditingIssue(issue);
    setFormData({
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
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingIssue(null);
    setFormData({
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
    setFormErrors({});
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

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
      ASSIGNED: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      IN_PROGRESS: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      RESOLVED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      CLOSED: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400",
    };
    return <Badge className={styles[status] || ""}>{status}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const styles: Record<string, string> = {
      LOW: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400",
      MEDIUM: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      HIGH: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
      URGENT: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    };
    return <Badge className={styles[priority] || ""}>{priority}</Badge>;
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredIssues = issues;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== RENDER ==========

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Issues & Grievance
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage citizen complaints and grievances
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={openCreateDialog} className="h-10">
            <Plus className="h-4 w-4 mr-2" />
            Add Issue
          </Button>
          <Button variant="outline" onClick={() => { fetchIssues(); fetchStats(); }} className="h-10">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.total_issues}</p>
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
      )}

      {/* ===== FILTERS ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <Label htmlFor="client" className="text-sm font-medium">Client</Label>
              <Select
                value={selectedClientId || ""}
                onValueChange={(value: string | null) => {
                  if (value) { setSelectedClientId(value); setCurrentPage(1); }
                }}
              >
                <SelectTrigger className="h-9 mt-1">
                  <SelectValue placeholder="All Clients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Clients</SelectItem>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.client_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status" className="text-sm font-medium">Status</Label>
              <Select
                value={selectedStatus}
                onValueChange={(value) => { setSelectedStatus(value ?? ""); setCurrentPage(1); }}
              >
                <SelectTrigger className="h-9 mt-1">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Status</SelectItem>
                  {statuses.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="priority" className="text-sm font-medium">Priority</Label>
              <Select
                value={selectedPriority}
                onValueChange={(value) => { setSelectedPriority(value ?? ""); setCurrentPage(1); }}
              >
                <SelectTrigger className="h-9 mt-1">
                  <SelectValue placeholder="All Priorities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Priorities</SelectItem>
                  {priorities.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="category" className="text-sm font-medium">Category</Label>
              <Select
                value={selectedCategory}
                onValueChange={(value) => { setSelectedCategory(value ?? ""); setCurrentPage(1); }}
              >
                <SelectTrigger className="h-9 mt-1">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="search" className="text-sm font-medium">Search</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="search"
                  placeholder="Search by title..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="pl-9 h-9"
                />
              </div>
            </div>
          </div>
          {(selectedClientId || selectedStatus || selectedPriority || selectedCategory || searchTerm) && (
            <div className="flex justify-end mt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedClientId("");
                  setSelectedStatus("");
                  setSelectedPriority("");
                  setSelectedCategory("");
                  setSearchTerm("");
                  setCurrentPage(1);
                }}
              >
                <X className="h-4 w-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">#</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Citizen</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Follow-ups</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : filteredIssues.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                    No issues found. Click "Add Issue" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredIssues.map((issue, index) => (
                  <TableRow key={issue.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-medium max-w-[150px] truncate">
                      {issue.title}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{issue.category}</Badge>
                    </TableCell>
                    <TableCell>{getPriorityBadge(issue.priority)}</TableCell>
                    <TableCell>{getStatusBadge(issue.status)}</TableCell>
                    <TableCell>{issue.citizen_name || "-"}</TableCell>
                    <TableCell>{issue.created_by_name || "-"}</TableCell>
                    <TableCell>{issue.follow_up_count || 0}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(issue)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {issue.status === "PENDING" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openAssignDialog(issue.id)}
                          className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                          title="Assign"
                        >
                          <UserCheck className="h-4 w-4" />
                        </Button>
                      )}
                      {issue.status !== "RESOLVED" && issue.status !== "CLOSED" && issue.status !== "REJECTED" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openResolveDialog(issue.id)}
                          className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                          title="Resolve"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(issue.id)}
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} entries
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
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
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="client_id">Client *</Label>
              <Select
                value={formData.client_id || ""}
                onValueChange={(value) => {
                  setFormData({ ...formData, client_id: value ?? "" });
                  if (formErrors.client_id) setFormErrors({ ...formErrors, client_id: "" });
                }}
              >
                <SelectTrigger className={formErrors.client_id ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.client_name} ({client.client_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.client_id && <p className="text-sm text-red-500">{formErrors.client_id}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="Enter issue title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={formErrors.title ? "border-red-500" : ""}
              />
              {formErrors.title && <p className="text-sm text-red-500">{formErrors.title}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the issue in detail..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => {
                    setFormData({ ...formData, category: value ?? "" });
                    if (formErrors.category) setFormErrors({ ...formErrors, category: "" });
                  }}
                >
                  <SelectTrigger className={formErrors.category ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.category && <p className="text-sm text-red-500">{formErrors.category}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority *</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) => {
                    setFormData({ ...formData, priority: value ?? ""});
                    if (formErrors.priority) setFormErrors({ ...formErrors, priority: "" });
                  }}
                >
                  <SelectTrigger className={formErrors.priority ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {priorities.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.priority && <p className="text-sm text-red-500">{formErrors.priority}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="Location address"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="citizen_name">Citizen Name</Label>
                <Input
                  id="citizen_name"
                  placeholder="Name of complainant"
                  value={formData.citizen_name}
                  onChange={(e) => setFormData({ ...formData, citizen_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="citizen_phone">Citizen Phone</Label>
                <Input
                  id="citizen_phone"
                  placeholder="Phone number"
                  value={formData.citizen_phone}
                  onChange={(e) => setFormData({ ...formData, citizen_phone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="citizen_email">Citizen Email</Label>
              <Input
                id="citizen_email"
                type="email"
                placeholder="Email address"
                value={formData.citizen_email}
                onChange={(e) => setFormData({ ...formData, citizen_email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="citizen_address">Citizen Address</Label>
              <Input
                id="citizen_address"
                placeholder="Address"
                value={formData.citizen_address}
                onChange={(e) => setFormData({ ...formData, citizen_address: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingIssue ? "Update" : "Create"}
            </Button>
          </DialogFooter>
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
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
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
              <Label htmlFor="assigned_to">Assign To *</Label>
              <Input
                id="assigned_to"
                placeholder="User ID or name"
                value={assignData.assigned_to}
                onChange={(e) => setAssignData({ ...assignData, assigned_to: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="assign_notes">Notes</Label>
              <Textarea
                id="assign_notes"
                placeholder="Additional notes..."
                value={assignData.notes}
                onChange={(e) => setAssignData({ ...assignData, notes: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssign} disabled={!assignData.assigned_to}>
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
            <DialogDescription>
              Mark this issue as resolved.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="resolved_notes">Resolution Notes *</Label>
              <Textarea
                id="resolved_notes"
                placeholder="How was this issue resolved?"
                value={resolveData.resolved_notes}
                onChange={(e) => setResolveData({ ...resolveData, resolved_notes: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="feedback">Feedback</Label>
              <Textarea
                id="feedback"
                placeholder="Citizen feedback..."
                value={resolveData.feedback}
                onChange={(e) => setResolveData({ ...resolveData, feedback: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="feedback_rating">Rating (1-5)</Label>
              <Input
                id="feedback_rating"
                type="number"
                min="1"
                max="5"
                placeholder="1-5"
                value={resolveData.feedback_rating}
                onChange={(e) => setResolveData({ ...resolveData, feedback_rating: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsResolveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleResolve} disabled={!resolveData.resolved_notes}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Resolve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}