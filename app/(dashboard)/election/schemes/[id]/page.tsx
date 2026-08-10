"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Users,
  Download,
  Upload,
  IndianRupee,
  Calendar,
  MapPin,
  FileSpreadsheet,
  Loader2,
  WifiOff,
  Clock,
  UserCheck,
  Eye,
  EyeOff,
  X,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
} from "recharts";
import { schemesAPI } from "@/app/services/api";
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

interface Voter {
  id: string;
  voter_id: string;
  name_english: string;
  name_other: string;
  gender: string;
  age: number;
  ac_no: string;
  ac_name: string;
  booth_no: string;
  booth_name_english: string;
  status: "requested" | "benefitted";
  phone: string;
  email: string;
  notes: string;
  uploaded_at: string;
}

interface Report {
  scheme: Scheme;
  total_voters: number;
  total_beneficiaries: number;
  pending_requests: number;
  conversion_rate: number;
  voters_by_gender: Record<string, number>;
  voters_by_age_group: Record<string, number>;
  voters_by_district: Record<string, number>;
}

interface KPI {
  scheme_id: string;
  scheme_name: string;
  total_requests: number;
  total_beneficiaries: number;
  conversion_rate: number;
}

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function SchemeDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const schemeId = params.id as string;

  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [voters, setVoters] = useState<Voter[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [voterStatusFilter, setVoterStatusFilter] = useState<string>("");
  const [voterSearch, setVoterSearch] = useState("");

  // Image management
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageAltText, setImageAltText] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Import dialog
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importStatus, setImportStatus] = useState<string>("requested");
  const [isImporting, setIsImporting] = useState(false);

  // Delete dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Export states
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string>("");

  // ========== API CALLS ==========

  const fetchScheme = useCallback(async () => {
    try {
      const response = await schemesAPI.getById(schemeId);
      setScheme(response);
    } catch (error) {
      console.error("Error fetching scheme:", error);
      toast.error("Failed to load scheme details");
    }
  }, [schemeId]);

  const fetchVoters = useCallback(async () => {
    try {
      const params: any = {
        skip: 0,
        limit: 100,
      };
      if (voterStatusFilter) params.status = voterStatusFilter;
      if (voterSearch) params.search = voterSearch;

      const response = await schemesAPI.getVoters(schemeId, params);
      setVoters(response.items || []);
    } catch (error) {
      console.error("Error fetching voters:", error);
      toast.error("Failed to load voters");
    }
  }, [schemeId, voterStatusFilter, voterSearch]);

  const fetchReport = useCallback(async () => {
    try {
      const response = await schemesAPI.getReport(schemeId);
      setReport(response);
    } catch (error) {
      console.error("Error fetching report:", error);
    }
  }, [schemeId]);

  const fetchKPI = useCallback(async () => {
    try {
      const response = await schemesAPI.getSchemeKPI(schemeId);
      setKpi(response);
    } catch (error) {
      console.error("Error fetching KPI:", error);
    }
  }, [schemeId]);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([
        fetchScheme(),
        fetchVoters(),
        fetchReport(),
        fetchKPI(),
      ]);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError("🚨 Cannot connect to server. Please check your network.");
      } else if (error.response?.status === 403) {
        setError("🔒 You don't have permission to view this scheme.");
      } else {
        setError("❌ Failed to load scheme details.");
      }
    } finally {
      setLoading(false);
    }
  }, [fetchScheme, fetchVoters, fetchReport, fetchKPI]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // ========== IMAGE MANAGEMENT ==========

  const handleUploadImage = async () => {
    if (!imageFile) {
      toast.error("Please select an image");
      return;
    }
    setIsUploadingImage(true);
    try {
      await schemesAPI.uploadImage(schemeId, imageFile, imageAltText);
      toast.success("Image uploaded successfully");
      setIsImageDialogOpen(false);
      setImageFile(null);
      setImageAltText("");
      await fetchScheme();
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!confirm("Are you sure you want to remove the image?")) return;
    try {
      await schemesAPI.removeImage(schemeId);
      toast.success("Image removed successfully");
      await fetchScheme();
    } catch (error) {
      console.error("Error removing image:", error);
      toast.error("Failed to remove image");
    }
  };

  // ========== EXPORT FUNCTIONS ==========

  const handleExportReport = async () => {
    setIsExporting(true);
    try {
      const blob = await schemesAPI.exportReport(schemeId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${scheme?.name || "scheme"}_report_${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Report exported successfully");
    } catch (error) {
      console.error("Error exporting report:", error);
      toast.error("Failed to export report");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportVoters = async () => {
    setIsExporting(true);
    try {
      const blob = await schemesAPI.exportSchemeVoters(schemeId, exportStatus || undefined);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${scheme?.name || "scheme"}_voters_${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Voters exported successfully");
    } catch (error) {
      console.error("Error exporting voters:", error);
      toast.error("Failed to export voters");
    } finally {
      setIsExporting(false);
    }
  };

  // ========== IMPORT FUNCTIONS ==========

  const handleImport = async () => {
    if (!importFile) return;
    setIsImporting(true);
    try {
      await schemesAPI.uploadVoters(schemeId, importFile, importStatus);
      toast.success("Voters imported successfully");
      setIsImportDialogOpen(false);
      setImportFile(null);
      await fetchVoters();
      await fetchReport();
      await fetchKPI();
    } catch (error) {
      console.error("Error importing voters:", error);
      toast.error("Failed to import voters");
    } finally {
      setIsImporting(false);
    }
  };

  // ========== DELETE ==========

  const handleDelete = async () => {
    try {
      await schemesAPI.delete(schemeId);
      toast.success("Scheme deleted successfully");
      router.push("/election/schemes");
    } catch (error) {
      console.error("Error deleting scheme:", error);
      toast.error("Failed to delete scheme");
    }
  };

  // ========== CHART DATA ==========

  const genderData = report?.voters_by_gender
    ? Object.entries(report.voters_by_gender).map(([name, value]) => ({
        name,
        value,
      }))
    : [];

  const ageGroupData = report?.voters_by_age_group
    ? Object.entries(report.voters_by_age_group).map(([name, value]) => ({
        name,
        value,
      }))
    : [];

  const COLORS = ["#3b82f6", "#ec4899", "#8b5cf6", "#22c55e", "#f59e0b", "#ef4444"];

  // ========== RENDER ==========

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <WifiOff className="h-12 w-12 text-red-500" />
        <p className="text-slate-600 dark:text-slate-400">{error}</p>
        <Button onClick={() => fetchAll()} className="bg-red-600 hover:bg-red-700">
          Try Again
        </Button>
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-slate-600 dark:text-slate-400">Scheme not found</p>
        <Button onClick={() => router.push("/election/schemes")} variant="outline">
          Back to Schemes
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/election/schemes")}
            className="h-9 w-9"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {scheme.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <Badge variant="outline" className={scheme.type === "national" ? "border-blue-500 text-blue-600" : "border-amber-500 text-amber-600"}>
                {scheme.type}
              </Badge>
              {getStatusBadge(scheme.status)}
              {scheme.state && (
                <Badge variant="outline">
                  <MapPin className="h-3 w-3 mr-1" />
                  {scheme.state}
                </Badge>
              )}
              {scheme.budget && (
                <Badge variant="outline">
                  <IndianRupee className="h-3 w-3 mr-1" />
                  {scheme.budget}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setIsImageDialogOpen(true)}
            className="h-10"
          >
            <Upload className="h-4 w-4 mr-2" />
            {scheme.image_url ? "Change Image" : "Upload Image"}
          </Button>
          {scheme.image_url && (
            <Button
              variant="outline"
              onClick={handleRemoveImage}
              className="h-10 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <X className="h-4 w-4 mr-2" />
              Remove Image
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => setIsImportDialogOpen(true)}
            className="h-10"
          >
            <Upload className="h-4 w-4 mr-2" />
            Import Voters
          </Button>
          <Button
            variant="outline"
            onClick={handleExportReport}
            className="h-10"
            disabled={isExporting}
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-4 w-4 mr-2" />
            )}
            Export Report
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/election/schemes/${schemeId}/edit`)}
            className="h-10"
          >
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="h-10"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {/* ===== SCHEME INFO ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2 border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-slate-500">Description</h3>
                <p className="text-slate-700 dark:text-slate-300 mt-1">
                  {scheme.description || "No description provided."}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-slate-500">Start Date</h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    {scheme.start_date ? new Date(scheme.start_date).toLocaleDateString() : "Not set"}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-500">End Date</h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    {scheme.end_date ? new Date(scheme.end_date).toLocaleDateString() : "Not set"}
                  </p>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-500">Created</h3>
                <p className="text-slate-700 dark:text-slate-300">
                  {new Date(scheme.created_at).toLocaleString()}
                </p>
              </div>
              {scheme.budget && (
                <div>
                  <h3 className="text-sm font-medium text-slate-500">Budget</h3>
                  <p className="text-slate-700 dark:text-slate-300">₹{scheme.budget}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            {scheme.image_url ? (
              <div className="relative w-full h-48 rounded-lg overflow-hidden group">
                <Image
                  src={scheme.image_url}
                  alt={scheme.image_alt_text || scheme.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsImageDialogOpen(true)}
                    className="text-white border-white hover:bg-white/20"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Change Image
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 bg-slate-100 dark:bg-slate-800 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700">
                <div className="text-center">
                  <div className="text-slate-400 text-6xl mb-2">🖼️</div>
                  <p className="text-sm text-slate-500">No image uploaded</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsImageDialogOpen(true)}
                    className="mt-2"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Image
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ===== KPI CARDS ===== */}
      {kpi && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{kpi.total_requests}</p>
              <p className="text-xs text-slate-500">Total Requests</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{kpi.total_beneficiaries}</p>
              <p className="text-xs text-slate-500">Beneficiaries</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">{kpi.conversion_rate}%</p>
              <p className="text-xs text-slate-500">Conversion Rate</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">{report?.pending_requests || 0}</p>
              <p className="text-xs text-slate-500">Pending</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===== TABS ===== */}
      <Tabs defaultValue="voters" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="voters">Voters</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Voters Tab */}
        <TabsContent value="voters" className="pt-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="text-base font-semibold">Scheme Voters</CardTitle>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {voters.length} voters linked to this scheme
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  placeholder="Search voters..."
                  value={voterSearch}
                  onChange={(e) => setVoterSearch(e.target.value)}
                  className="h-9 w-full sm:w-48"
                />
                <Select
                  value={voterStatusFilter}
                  onValueChange={(value) => setVoterStatusFilter(value || "")}
                >
                  <SelectTrigger className="h-9 w-full sm:w-36">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Status</SelectItem>
                    <SelectItem value="requested">Requested</SelectItem>
                    <SelectItem value="benefitted">Benefitted</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportVoters}
                  disabled={isExporting}
                  className="h-9"
                >
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Voter ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>AC</TableHead>
                    <TableHead>Booth</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {voters.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                        No voters found for this scheme.
                        <br />
                        <span className="text-sm">Click "Import Voters" to add voters.</span>
                      </TableCell>
                    </TableRow>
                  ) : (
                    voters.map((voter, index) => (
                      <TableRow key={voter.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-mono text-sm">{voter.voter_id}</TableCell>
                        <TableCell className="font-medium">{voter.name_english}</TableCell>
                        <TableCell>{voter.gender}</TableCell>
                        <TableCell>{voter.age}</TableCell>
                        <TableCell>{voter.ac_no}</TableCell>
                        <TableCell>{voter.booth_no}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              voter.status === "benefitted"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                            }
                          >
                            {voter.status === "benefitted" ? (
                              <Check className="h-3 w-3 mr-1" />
                            ) : (
                              <Clock className="h-3 w-3 mr-1" />
                            )}
                            {voter.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Gender Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {genderData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={genderData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {genderData.map((entry, index) => (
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

            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Age Group Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {ageGroupData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={ageGroupData}>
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
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="pt-4">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Scheme Reports</CardTitle>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Export reports for this scheme
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  onClick={handleExportReport}
                  disabled={isExporting}
                  className="h-20 flex flex-col gap-1"
                >
                  {isExporting ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="h-6 w-6" />
                  )}
                  <span>Full Report</span>
                  <span className="text-xs text-slate-400">.xlsx</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={handleExportVoters}
                  disabled={isExporting}
                  className="h-20 flex flex-col gap-1"
                >
                  {isExporting ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <Users className="h-6 w-6" />
                  )}
                  <span>Voters List</span>
                  <span className="text-xs text-slate-400">.xlsx</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => window.print()}
                  className="h-20 flex flex-col gap-1"
                >
                  <Download className="h-6 w-6" />
                  <span>Print Report</span>
                  <span className="text-xs text-slate-400">PDF</span>
                </Button>
              </div>
              {scheme.image_url && (
                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                  <p className="text-sm text-slate-500">Image URL:</p>
                  <p className="text-xs text-slate-400 break-all">{scheme.image_url}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ===== UPLOAD IMAGE DIALOG ===== */}
      <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Upload Image</DialogTitle>
            <DialogDescription>
              Upload an image for {scheme.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="image">Image File *</Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="cursor-pointer"
              />
              <p className="text-xs text-slate-400">Supported: JPG, PNG, GIF, WebP</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="alt_text">Alt Text</Label>
              <Input
                id="alt_text"
                placeholder="Describe the image for accessibility..."
                value={imageAltText}
                onChange={(e) => setImageAltText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsImageDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUploadImage}
              disabled={!imageFile || isUploadingImage}
              className="bg-red-600 hover:bg-red-700"
            >
              {isUploadingImage ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload Image"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== IMPORT VOTERS DIALOG ===== */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Import Voters</DialogTitle>
            <DialogDescription>
              Upload an Excel file with voter data for {scheme.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="status">Default Status</Label>
              <Select
                value={importStatus}
                onValueChange={(value) => setImportStatus(value || "requested")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="requested">Requested</SelectItem>
                  <SelectItem value="benefitted">Benefitted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-6 text-center">
              <Upload className="h-10 w-10 mx-auto text-slate-400" />
              <p className="mt-2 text-sm text-slate-500">
                {importFile ? importFile.name : "Click to select Excel file"}
              </p>
              <Input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className="mt-2 cursor-pointer"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsImportDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={!importFile || isImporting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isImporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                "Import Voters"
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
              Are you sure you want to delete "{scheme.name}"?
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                ⚠️ This action cannot be undone!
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
    </div>
  );
}

// ============================================
// 📋 HELPER FUNCTIONS
// ============================================

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    inactive: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    draft: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  };
  return <Badge className={styles[status] || ""}>{status}</Badge>;
}