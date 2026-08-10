"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  Image as ImageIcon,
  X,
  Loader2,
  WifiOff,
  FileSpreadsheet,
  Upload,
  Download,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { schemesAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface Scheme {
  id: string;
  name: string;
  description: string;
  type: "national" | "state";
  state: string;
  status: "active" | "inactive" | "draft";
  start_date: string | null;
  end_date: string | null;
  budget: string;
  image_url: string;
  image_alt_text: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Stats {
  total_schemes: number;
  national_schemes: number;
  state_schemes: number;
  total_beneficiaries: number;
  total_requests: number;
  active_schemes: number;
}

interface DashboardGraphs {
  status_distribution: Record<string, number>;
  type_distribution: Record<string, number>;
  monthly_trend: Array<{
    month: string;
    year: number;
    month_name: string;
    schemes_created: number;
    voters_added: number;
    beneficiaries_added: number;
  }>;
  top_schemes_by_voters: Array<{
    scheme_id: string;
    scheme_name: string;
    total_voters: number;
    total_beneficiaries: number;
    conversion_rate: number;
  }>;
  top_schemes_by_beneficiaries: Array<{
    scheme_id: string;
    scheme_name: string;
    total_voters: number;
    total_beneficiaries: number;
    conversion_rate: number;
  }>;
  total_schemes: number;
  total_voters: number;
  total_beneficiaries: number;
  conversion_rate: number;
}

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function SchemesManagement() {
  // ========== STATE ==========
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [graphs, setGraphs] = useState<DashboardGraphs | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [activeTab, setActiveTab] = useState("list");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingScheme, setEditingScheme] = useState<Scheme | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Export states
  const [isExporting, setIsExporting] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "state",
    state: "",
    status: "draft",
    start_date: "",
    end_date: "",
    budget: "",
    image_alt_text: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // ========== CHART COLORS ==========
  const COLORS = ["#3b82f6", "#ec4899", "#8b5cf6", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4"];

  // ========== API CALLS ==========

  const fetchStats = useCallback(async () => {
    try {
      const response = await schemesAPI.getDashboardKPI();
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  }, []);

  const fetchGraphs = useCallback(async () => {
    try {
      const response = await schemesAPI.getDashboardGraphs();
      setGraphs(response);
    } catch (error) {
      console.error("Error fetching graphs:", error);
    }
  }, []);

  const fetchSchemes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = {
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
      };
      if (selectedType) params.scheme_type = selectedType;
      if (selectedStatus) params.status = selectedStatus;
      if (searchTerm) params.search = searchTerm;

      const response = await schemesAPI.getAll(params);
      setSchemes(response.items || []);
      setTotalItems(response.total || 0);
    } catch (error: any) {
      console.error("Error fetching schemes:", error);
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError("🚨 Cannot connect to server. Please check your network.");
      } else if (error.response?.status === 403) {
        setError("🔒 You don't have permission to view schemes. Please contact your administrator.");
      } else {
        setError("❌ Failed to load schemes. Please try again.");
      }
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  }, [selectedType, selectedStatus, searchTerm, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchStats();
    fetchGraphs();
    fetchSchemes();
  }, [fetchStats, fetchGraphs, fetchSchemes]);

  // ========== CRUD OPERATIONS ==========

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Scheme name is required";
    if (!formData.type) errors.type = "Scheme type is required";
    if (formData.type === "state" && !formData.state.trim()) {
      errors.state = "State is required for state schemes";
    }
    if (!formData.status) errors.status = "Status is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("description", formData.description || "");
      data.append("type", formData.type);
      data.append("status", formData.status);
      if (formData.state) data.append("state", formData.state);
      if (formData.budget) data.append("budget", formData.budget);
      if (formData.start_date) data.append("start_date", formData.start_date);
      if (formData.end_date) data.append("end_date", formData.end_date);
      if (formData.image_alt_text) data.append("image_alt_text", formData.image_alt_text);
      if (imageFile) data.append("image_file", imageFile);

      if (editingScheme) {
        await schemesAPI.update(editingScheme.id, data);
        toast.success("Scheme Updated", {
          description: `${formData.name} has been updated successfully.`,
        });
      } else {
        await schemesAPI.create(data);
        toast.success("Scheme Created", {
          description: `${formData.name} has been created successfully.`,
        });
      }
      await fetchSchemes();
      await fetchStats();
      await fetchGraphs();
      closeDialog();
    } catch (error: any) {
      console.error("Error saving scheme:", error);
      const errorMsg = error.response?.data?.detail || "Could not save scheme. Please try again.";
      toast.error("Failed to Save", {
        description: errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await schemesAPI.delete(deletingId);
      toast.success("Scheme Deleted", {
        description: "Scheme has been deleted successfully.",
      });
      await fetchSchemes();
      await fetchStats();
      await fetchGraphs();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting scheme:", error);
      toast.error("Delete Failed", {
        description: "Could not delete scheme. Please try again.",
      });
    }
  };

  // ========== EXPORT FUNCTIONS ==========

  const handleExportAll = async () => {
    setIsExporting(true);
    try {
      const blob = await schemesAPI.exportAllSchemes();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `all_schemes_${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("All schemes exported successfully");
    } catch (error) {
      console.error("Error exporting schemes:", error);
      toast.error("Failed to export schemes");
    } finally {
      setIsExporting(false);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingScheme(null);
    setFormData({
      name: "",
      description: "",
      type: "state",
      state: "",
      status: "draft",
      start_date: "",
      end_date: "",
      budget: "",
      image_alt_text: "",
    });
    setImageFile(null);
    setImagePreview(null);
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (scheme: Scheme) => {
    setEditingScheme(scheme);
    setFormData({
      name: scheme.name,
      description: scheme.description || "",
      type: scheme.type,
      state: scheme.state || "",
      status: scheme.status,
      start_date: scheme.start_date?.split("T")[0] || "",
      end_date: scheme.end_date?.split("T")[0] || "",
      budget: scheme.budget || "",
      image_alt_text: scheme.image_alt_text || "",
    });
    setImageFile(null);
    setImagePreview(scheme.image_url || null);
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingScheme(null);
    setFormData({
      name: "",
      description: "",
      type: "state",
      state: "",
      status: "draft",
      start_date: "",
      end_date: "",
      budget: "",
      image_alt_text: "",
    });
    setImageFile(null);
    setImagePreview(null);
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      inactive: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      draft: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    };
    return <Badge className={styles[status] || ""}>{status}</Badge>;
  };

  // ========== PAGINATION ==========

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== CHART DATA ==========

  const statusData = graphs?.status_distribution
    ? Object.entries(graphs.status_distribution).map(([name, value]) => ({ name, value }))
    : [];

  const typeData = graphs?.type_distribution
    ? Object.entries(graphs.type_distribution).map(([name, value]) => ({ name, value }))
    : [];

  const trendData = graphs?.monthly_trend || [];

  // ========== RENDER ==========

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
            Schemes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage government schemes and beneficiaries
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExportAll} disabled={isExporting} className="h-10">
            {isExporting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Export All
          </Button>
          <Button onClick={openCreateDialog} className="h-10 bg-red-600 hover:bg-red-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Scheme
          </Button>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.total_schemes}</p>
              <p className="text-xs text-slate-500">Total Schemes</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{stats.active_schemes}</p>
              <p className="text-xs text-slate-500">Active</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">{stats.national_schemes}</p>
              <p className="text-xs text-slate-500">National</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">{stats.state_schemes}</p>
              <p className="text-xs text-slate-500">State</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-pink-600">{stats.total_requests || 0}</p>
              <p className="text-xs text-slate-500">Requests</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-emerald-600">{stats.total_beneficiaries || 0}</p>
              <p className="text-xs text-slate-500">Beneficiaries</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===== TABS ===== */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="list">Scheme List</TabsTrigger>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
        </TabsList>

        {/* ===== LIST TAB ===== */}
        <TabsContent value="list" className="pt-4 space-y-4">
          {/* ===== FILTERS ===== */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="type" className="text-sm font-medium">Type</Label>
                  <Select
                    value={selectedType}
                    onValueChange={(value) => { setSelectedType(value ?? ""); setCurrentPage(1); }}
                  >
                    <SelectTrigger className="h-9 mt-1">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Types</SelectItem>
                      <SelectItem value="national">National</SelectItem>
                      <SelectItem value="state">State</SelectItem>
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
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="lg:col-span-2">
                  <Label htmlFor="search" className="text-sm font-medium">Search</Label>
                  <div className="relative mt-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="search"
                      placeholder="Search by name..."
                      value={searchTerm}
                      onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                      className="pl-9 h-9"
                    />
                  </div>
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
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Budget</TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        <p className="mt-2">Loading schemes...</p>
                      </TableCell>
                    </TableRow>
                  ) : schemes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                        No schemes found. Click "Add Scheme" to create one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    schemes.map((scheme, index) => (
                      <TableRow key={scheme.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
                        <TableCell className="font-medium text-slate-900 dark:text-white">
                          <Link href={`/election/schemes/${scheme.id}`} className="hover:text-red-600 hover:underline">
                            {scheme.name}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={scheme.type === "national" ? "border-blue-500 text-blue-600" : "border-amber-500 text-amber-600"}>
                            {scheme.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{scheme.state || "-"}</TableCell>
                        <TableCell>{getStatusBadge(scheme.status)}</TableCell>
                        <TableCell>{scheme.budget ? `₹${scheme.budget}` : "-"}</TableCell>
                        <TableCell>
                          {scheme.image_url ? (
                            <div className="relative h-10 w-10 rounded overflow-hidden">
                              <Image
                                src={scheme.image_url}
                                alt={scheme.image_alt_text || scheme.name}
                                fill
                                className="object-cover"
                                sizes="40px"
                              />
                            </div>
                          ) : (
                            <ImageIcon className="h-5 w-5 text-slate-300" />
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(scheme)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(scheme.id)}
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
        </TabsContent>

        {/* ===== DASHBOARD TAB ===== */}
        <TabsContent value="dashboard" className="pt-4 space-y-4">
          {/* Dashboard Summary Cards */}
          {graphs && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-blue-600">{graphs.total_schemes}</p>
                  <p className="text-xs text-slate-500">Total Schemes</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">{graphs.total_voters}</p>
                  <p className="text-xs text-slate-500">Total Voters</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-purple-600">{graphs.total_beneficiaries}</p>
                  <p className="text-xs text-slate-500">Beneficiaries</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-amber-600">{graphs.conversion_rate}%</p>
                  <p className="text-xs text-slate-500">Conversion Rate</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Status Distribution */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {statusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[250px] text-slate-400">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Type Distribution */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Type Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {typeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={typeData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[250px] text-slate-400">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Monthly Trend */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Monthly Trend</CardTitle>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Schemes created, voters and beneficiaries added over time
              </p>
            </CardHeader>
            <CardContent>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month_name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="schemes_created"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Schemes"
                    />
                    <Line
                      type="monotone"
                      dataKey="voters_added"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      name="Voters"
                    />
                    <Line
                      type="monotone"
                      dataKey="beneficiaries_added"
                      stroke="#22c55e"
                      strokeWidth={2}
                      name="Beneficiaries"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-slate-400">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Schemes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Top Schemes by Voters</CardTitle>
              </CardHeader>
              <CardContent>
                {graphs?.top_schemes_by_voters && graphs.top_schemes_by_voters.length > 0 ? (
                  <div className="space-y-3">
                    {graphs.top_schemes_by_voters.slice(0, 5).map((scheme, index) => (
                      <div key={scheme.scheme_id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-slate-500">#{index + 1}</span>
                          <span className="font-medium text-slate-900 dark:text-white">{scheme.scheme_name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{scheme.total_voters} voters</Badge>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            {scheme.conversion_rate}%
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400">No data available</div>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Top Schemes by Beneficiaries</CardTitle>
              </CardHeader>
              <CardContent>
                {graphs?.top_schemes_by_beneficiaries && graphs.top_schemes_by_beneficiaries.length > 0 ? (
                  <div className="space-y-3">
                    {graphs.top_schemes_by_beneficiaries.slice(0, 5).map((scheme, index) => (
                      <div key={scheme.scheme_id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-slate-500">#{index + 1}</span>
                          <span className="font-medium text-slate-900 dark:text-white">{scheme.scheme_name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{scheme.total_beneficiaries} beneficiaries</Badge>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            {scheme.conversion_rate}%
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400">No data available</div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* ===== ADD/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingScheme ? "Edit Scheme" : "Add Scheme"}
            </DialogTitle>
            <DialogDescription>
              {editingScheme
                ? "Update the scheme details below."
                : "Fill in the details to create a new scheme."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Scheme Name *</Label>
              <Input
                id="name"
                placeholder="Enter scheme name..."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={formErrors.name ? "border-red-500" : ""}
              />
              {formErrors.name && <p className="text-sm text-red-500">{formErrors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the scheme..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => {
                    setFormData({ ...formData, type: value ?? "" });
                    if (formErrors.type) setFormErrors({ ...formErrors, type: "" });
                  }}
                >
                  <SelectTrigger className={formErrors.type ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="national">National</SelectItem>
                    <SelectItem value="state">State</SelectItem>
                  </SelectContent>
                </Select>
                {formErrors.type && <p className="text-sm text-red-500">{formErrors.type}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => {
                    setFormData({ ...formData, status: value ?? "" });
                    if (formErrors.status) setFormErrors({ ...formErrors, status: "" });
                  }}
                >
                  <SelectTrigger className={formErrors.status ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
                {formErrors.status && <p className="text-sm text-red-500">{formErrors.status}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="state">State (for state schemes)</Label>
                <Input
                  id="state"
                  placeholder="e.g., Uttar Pradesh"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className={formErrors.state ? "border-red-500" : ""}
                  disabled={formData.type === "national"}
                />
                {formErrors.state && <p className="text-sm text-red-500">{formErrors.state}</p>}
                {formData.type === "national" && (
                  <p className="text-xs text-slate-400">State not required for national schemes</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="budget">Budget</Label>
                <Input
                  id="budget"
                  placeholder="e.g., 100000"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end_date">End Date</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Image</Label>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="cursor-pointer"
                  />
                </div>
                {imagePreview && (
                  <div className="relative h-16 w-16 rounded overflow-hidden flex-shrink-0 border">
                    <Image
                      src={imagePreview}
                      alt="Preview"
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                )}
              </div>
              <p className="text-xs text-slate-400">Supported: JPG, PNG, GIF, WebP</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image_alt_text">Image Alt Text</Label>
              <Input
                id="image_alt_text"
                placeholder="Describe the image for accessibility..."
                value={formData.image_alt_text}
                onChange={(e) => setFormData({ ...formData, image_alt_text: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {editingScheme ? "Updating..." : "Creating..."}
                </>
              ) : (
                editingScheme ? "Update" : "Create"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Scheme</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this scheme?
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                ⚠️ This action cannot be undone.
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
    </motion.div>
  );
}