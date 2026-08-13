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
  File,
  Archive,
  Download,
  GitBranch,
  FileText,
  Tag,
  Folder,
  X,
  Loader2,
  FileArchive,
  Upload,
  Save,
  Clock,
  CheckCircle,
  BarChart3,
  PieChart as PieChartIcon,
  FileDown,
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
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// ============================================================
// TYPES
// ============================================================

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

interface FileTrackingListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: FileTracking[];
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const getStatusColor = (isArchived: boolean) => {
  return isArchived ? "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400" : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
};

const getStatusLabel = (isArchived: boolean) => {
  return isArchived ? "Archived" : "Active";
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return "N/A";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

// ============================================================
 // ANALYTICS HELPERS
 // ============================================================

const normalizeLabel = (value?: string | null) => {
  const normalized = value?.trim();
  return normalized || "Uncategorized";
};

const buildCountData = (items: FileTracking[], getLabel: (file: FileTracking) => string) => {
  const counts = new Map<string, number>();

  items.forEach((file) => {
    const label = getLabel(file);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });

  return Array.from(counts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
};

const escapeCsvValue = (value: unknown) => {
  const stringValue = value === null || value === undefined ? "" : String(value);
  return `"${stringValue.replace(/"/g, '""')}"`;
};

// ============================================================
// MAIN FILE TRACKING MODULE COMPONENT
// ============================================================

interface FileTrackingModuleProps {
  clientId: string;
  fileTrackingAPI: any;
  toast: {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
  };
}

export function FileTrackingModule({ clientId, fileTrackingAPI, toast }: FileTrackingModuleProps) {
  // ============================================================
  // STATE
  // ============================================================
  const [files, setFiles] = useState<FileTracking[]>([]);
  const [filesTotal, setFilesTotal] = useState(0);
  const [filesLoading, setFilesLoading] = useState(false);
  const [fileSearch, setFileSearch] = useState("");
  const [fileCategoryFilter, setFileCategoryFilter] = useState<string>("");
  const [fileArchiveFilter, setFileArchiveFilter] = useState<boolean>(false);
  const [filePage, setFilePage] = useState(1);
  const filesPerPage = 10;

  type ChartMode = "category" | "type" | "status";
  const [chartMode, setChartMode] = useState<ChartMode>("category");
  const [reportDownloading, setReportDownloading] = useState(false);

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isVersionDialogOpen, setIsVersionDialogOpen] = useState(false);
  const [isVersionsListDialogOpen, setIsVersionsListDialogOpen] = useState(false);

  // Form states
  const [editingFile, setEditingFile] = useState<FileTracking | null>(null);
  const [viewingFile, setViewingFile] = useState<FileTracking | null>(null);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);
  const [fileVersions, setFileVersions] = useState<FileTrackingVersion[]>([]);
  const [fileFormData, setFileFormData] = useState<Partial<FileTracking>>({});
  const [fileFormErrors, setFileFormErrors] = useState<Record<string, string>>({});
  const [fileSubmitting, setFileSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedVersionFile, setSelectedVersionFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const versionFileInputRef = useRef<HTMLInputElement>(null);

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchFiles = useCallback(async () => {
    if (!clientId) return;
    try {
      setFilesLoading(true);
      const response = await fileTrackingAPI.getAll({
        client_id: clientId,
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
      toast.error("Error", "Failed to fetch files. Please try again.");
    } finally {
      setFilesLoading(false);
    }
  }, [clientId, filePage, fileCategoryFilter, fileSearch, fileArchiveFilter]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const openCreateDialog = () => {
    setFileFormData({
      client_id: clientId,
      version: 1,
      is_archived: false,
      is_active: true,
    });
    setFileFormErrors({});
    setSelectedFile(null);
    setIsCreateDialogOpen(true);
  };

  const openEditDialog = (file: FileTracking) => {
    setEditingFile(file);
    setFileFormData(file);
    setFileFormErrors({});
    setSelectedFile(null);
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (file: FileTracking) => {
    setViewingFile(file);
    setIsViewDialogOpen(true);
  };

  const openDeleteDialog = (id: string) => {
    setDeletingFileId(id);
    setIsDeleteDialogOpen(true);
  };

  const openVersionsListDialog = async (file: FileTracking) => {
    try {
      const versions = await fileTrackingAPI.getVersions(file.id);
      setFileVersions(versions);
      setViewingFile(file);
      setIsVersionsListDialogOpen(true);
    } catch (error: any) {
      console.error("Error fetching versions:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to fetch versions.");
    }
  };

  const openVersionUploadDialog = (file: FileTracking) => {
    setViewingFile(file);
    setSelectedVersionFile(null);
    setIsVersionDialogOpen(true);
  };

  const closeCreateDialog = () => {
    setIsCreateDialogOpen(false);
    setFileFormData({});
    setFileFormErrors({});
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const closeEditDialog = () => {
    setIsEditDialogOpen(false);
    setEditingFile(null);
    setFileFormData({});
    setFileFormErrors({});
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const closeViewDialog = () => {
    setIsViewDialogOpen(false);
    setViewingFile(null);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletingFileId(null);
  };

  const closeVersionDialog = () => {
    setIsVersionDialogOpen(false);
    setSelectedVersionFile(null);
    if (versionFileInputRef.current) {
      versionFileInputRef.current.value = "";
    }
  };

  const closeVersionsListDialog = () => {
    setIsVersionsListDialogOpen(false);
    setFileVersions([]);
    setViewingFile(null);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!fileFormData.file_name?.trim()) errors.file_name = "File name is required";
    if (!editingFile && !selectedFile) errors.file = "Please select a file to upload";
    setFileFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    try {
      setFileSubmitting(true);
      const formData = new FormData();
      
      if (selectedFile) {
        formData.append("file", selectedFile);
      }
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

      await fileTrackingAPI.create(formData);
      toast.success("Success", "File uploaded successfully.");
      await fetchFiles();
      closeCreateDialog();
    } catch (error: any) {
      console.error("Error creating file:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to upload file.");
    } finally {
      setFileSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!validateForm() || !editingFile) return;
    try {
      setFileSubmitting(true);
      const formData = new FormData();
      
      if (selectedFile) {
        formData.append("file", selectedFile);
      }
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
      if (fileFormData.is_archived !== undefined) {
        formData.append("is_archived", String(fileFormData.is_archived));
      }

      await fileTrackingAPI.update(editingFile.id, formData);
      toast.success("Success", "File updated successfully.");
      await fetchFiles();
      closeEditDialog();
    } catch (error: any) {
      console.error("Error updating file:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update file.");
    } finally {
      setFileSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingFileId) return;
    try {
      await fileTrackingAPI.delete(deletingFileId);
      toast.success("Success", "File deleted successfully.");
      await fetchFiles();
      closeDeleteDialog();
    } catch (error: any) {
      console.error("Error deleting file:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to delete file.");
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await fileTrackingAPI.archive(id);
      toast.success("Success", "File archived successfully.");
      await fetchFiles();
    } catch (error: any) {
      console.error("Error archiving file:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to archive file.");
    }
  };

  const handleUnarchive = async (id: string) => {
    try {
      await fileTrackingAPI.unarchive(id);
      toast.success("Success", "File unarchived successfully.");
      await fetchFiles();
    } catch (error: any) {
      console.error("Error unarchiving file:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to unarchive file.");
    }
  };

  const handleVersionUpload = async () => {
    if (!viewingFile || !selectedVersionFile) {
      toast.error("Error", "Please select a file to upload.");
      return;
    }
    try {
      setFileSubmitting(true);
      const formData = new FormData();
      formData.append("file", selectedVersionFile);
      
      const notes = prompt("Enter version notes (optional):");
      if (notes !== null) {
        formData.append("notes", notes);
      }

      await fileTrackingAPI.createVersion(viewingFile.id, formData);
      toast.success("Success", "New version uploaded successfully.");
      await fetchFiles();
      closeVersionDialog();
    } catch (error: any) {
      console.error("Error uploading version:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to upload version.");
    } finally {
      setFileSubmitting(false);
    }
  };

  // ============================================================
  // ANALYTICS + REPORT
  // ============================================================

  const categoryChartData = buildCountData(
    files,
    (file) => normalizeLabel(file.category)
  );

  const typeChartData = buildCountData(
    files,
    (file) => normalizeLabel(file.file_type)
  );

  const statusChartData = [
    {
      name: "Active",
      value: files.filter((file) => !file.is_archived).length,
    },
    {
      name: "Archived",
      value: files.filter((file) => file.is_archived).length,
    },
  ].filter((item) => item.value > 0);

  const currentChartData =
    chartMode === "category"
      ? categoryChartData
      : chartMode === "type"
        ? typeChartData
        : statusChartData;

  const totalVisibleFiles = files.length;
  const activeFiles = files.filter((file) => !file.is_archived).length;
  const archivedFiles = files.filter((file) => file.is_archived).length;
  const totalVersions = files.reduce(
    (total, file) => total + Math.max(Number(file.version) || 1, 1),
    0
  );
  const totalStorageBytes = files.reduce(
    (total, file) => total + (Number(file.file_size) || 0),
    0
  );

  const handleChartItemClick = (entry: { name?: string }) => {
    const selected = entry?.name?.trim();
    if (!selected) return;

    if (chartMode === "category") {
      setFileCategoryFilter(selected === "Uncategorized" ? "" : selected);
      setFilePage(1);
    } else if (chartMode === "type") {
      setFileSearch(selected === "Uncategorized" ? "" : selected);
      setFilePage(1);
    } else if (chartMode === "status") {
      setFileArchiveFilter(selected === "Archived");
      setFilePage(1);
    }
  };

  const downloadReport = async () => {
    try {
      setReportDownloading(true);

      let reportFiles = files;

      try {
        const response = await fileTrackingAPI.getAll({
          client_id: clientId,
          skip: 0,
          limit: 1000,
          category: fileCategoryFilter || undefined,
          search: fileSearch || undefined,
          is_archived: fileArchiveFilter || undefined,
        });

        if (Array.isArray(response?.items)) {
          reportFiles = response.items;
        }
      } catch (reportFetchError) {
        console.warn(
          "Could not fetch the full report dataset; using the currently loaded files.",
          reportFetchError
        );
      }

      const reportActive = reportFiles.filter((file) => !file.is_archived).length;
      const reportArchived = reportFiles.filter((file) => file.is_archived).length;
      const reportStorage = reportFiles.reduce(
        (total, file) => total + (Number(file.file_size) || 0),
        0
      );

      const rows: string[][] = [
        ["File Tracking Report"],
        ["Generated At", new Date().toLocaleString("en-IN")],
        ["Client ID", clientId],
        ["Total Files", String(reportFiles.length)],
        ["Active Files", String(reportActive)],
        ["Archived Files", String(reportArchived)],
        ["Total Storage Bytes", String(reportStorage)],
        [],
        [
          "File Name",
          "Category",
          "Sub-Category",
          "File Type",
          "File Size",
          "Version",
          "Status",
          "Uploaded At",
          "Updated At",
          "File URL",
        ],
        ...reportFiles.map((file) => [
          file.file_name,
          file.category || "",
          file.sub_category || "",
          file.file_type || "",
          String(file.file_size ?? ""),
          String(file.version ?? ""),
          file.is_archived ? "Archived" : "Active",
          formatDateTime(file.created_at),
          formatDateTime(file.updated_at),
          file.file_url,
        ]),
      ];

      const csv = rows
        .map((row) => row.map(escapeCsvValue).join(","))
        .join("\r\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `file-tracking-report-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      toast.success("Report downloaded", "The file tracking report was downloaded as CSV.");
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Report failed", "Unable to generate the report.");
    } finally {
      setReportDownloading(false);
    }
  };

  // ============================================================
  // RENDER FUNCTIONS
  // ============================================================

  const renderStatusBadge = (isArchived: boolean) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(isArchived)}`}>
        {getStatusLabel(isArchived)}
      </span>
    );
  };

  const renderTable = () => {
    if (filesLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      );
    }

    if (files.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <File className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">No files found</p>
          <p className="text-sm text-slate-400 dark:text-slate-500">Click "Add File" to upload one</p>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-800">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-800/50">
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">File Name</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Category</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Type</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Size</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Version</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Status</TableHead>
              <TableHead className="text-right font-semibold text-slate-600 dark:text-slate-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((file) => (
              <TableRow key={file.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <TableCell>
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                      <FileText className="h-4 w-4 text-slate-400" />
                      {file.file_name}
                    </div>
                    {file.file_description && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                        {file.file_description}
                      </div>
                    )}
                    {file.tags && file.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {file.tags.slice(0, 3).map((tag, i) => (
                          <span key={i} className="text-[10px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-slate-500 dark:text-slate-400">
                            #{tag}
                          </span>
                        ))}
                        {file.tags.length > 3 && (
                          <span className="text-[10px] px-1.5 py-0.5 text-slate-400">+{file.tags.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {file.category ? (
                    <Badge variant="outline" className="text-xs">
                      {file.category}
                    </Badge>
                  ) : (
                    <span className="text-slate-400 text-sm">N/A</span>
                  )}
                  {file.sub_category && (
                    <div className="text-xs text-slate-400 mt-0.5">{file.sub_category}</div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs bg-slate-100 dark:bg-slate-700">
                    {file.file_type || "Unknown"}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-700 dark:text-slate-300">
                  {formatFileSize(file.file_size)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className="text-xs">
                      v{file.version}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-slate-400 hover:text-slate-600"
                      onClick={() => openVersionsListDialog(file)}
                      title="View Versions"
                    >
                      <GitBranch className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell>{renderStatusBadge(file.is_archived)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      onClick={() => window.open(file.file_url, '_blank')}
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      onClick={() => openVersionUploadDialog(file)}
                      title="Upload New Version"
                    >
                      <Upload className="h-4 w-4" />
                    </Button>
                    {file.is_archived ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20"
                        onClick={() => handleUnarchive(file.id)}
                        title="Unarchive"
                      >
                        <FileArchive className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                        onClick={() => handleArchive(file.id)}
                        title="Archive"
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      onClick={() => openViewDialog(file)}
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      onClick={() => openEditDialog(file)}
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                      onClick={() => openDeleteDialog(file.id)}
                      title="Delete"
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
  // MAIN RENDER
  // ============================================================

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search files by name, description, category..."
            value={fileSearch}
            onChange={(e) => setFileSearch(e.target.value)}
            className="pl-9 h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            onKeyDown={(e) => e.key === "Enter" && fetchFiles()}
          />
        </div>
        <Input
          placeholder="Category"
          value={fileCategoryFilter}
          onChange={(e) => setFileCategoryFilter(e.target.value)}
          className="w-[180px] h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
        />
        <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          <Label className="text-sm whitespace-nowrap text-slate-600 dark:text-slate-300">Archived</Label>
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
          Add File
        </Button>
      </div>

      {/* ============================================================
          ANALYTICS DASHBOARD
          ============================================================ */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              File Analytics
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Interactive insights for the currently filtered file records.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={chartMode === "category" ? "default" : "outline"}
              size="sm"
              onClick={() => setChartMode("category")}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Categories
            </Button>
            <Button
              type="button"
              variant={chartMode === "type" ? "default" : "outline"}
              size="sm"
              onClick={() => setChartMode("type")}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              File Types
            </Button>
            <Button
              type="button"
              variant={chartMode === "status" ? "default" : "outline"}
              size="sm"
              onClick={() => setChartMode("status")}
            >
              <PieChartIcon className="h-4 w-4 mr-2" />
              Status
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={downloadReport}
              disabled={reportDownloading}
            >
              {reportDownloading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4 mr-2" />
              )}
              {reportDownloading ? "Preparing..." : "Download Report"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Files</div>
            <div className="text-2xl font-semibold text-slate-900 dark:text-white mt-1">
              {totalVisibleFiles}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Active</div>
            <div className="text-2xl font-semibold text-green-600 mt-1">
              {activeFiles}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Archived</div>
            <div className="text-2xl font-semibold text-slate-600 dark:text-slate-300 mt-1">
              {archivedFiles}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Storage</div>
            <div className="text-2xl font-semibold text-slate-900 dark:text-white mt-1">
              {formatFileSize(totalStorageBytes)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {totalVersions} version records
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="font-medium text-slate-900 dark:text-white">
                {chartMode === "category"
                  ? "Files by Category"
                  : chartMode === "type"
                    ? "Files by File Type"
                    : "Files by Status"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hover for details. Click a bar or pie slice to filter the table.
              </p>
            </div>
            <span className="text-xs text-slate-400">
              {currentChartData.length} groups
            </span>
          </div>

          {currentChartData.length === 0 ? (
            <div className="h-[280px] flex items-center justify-center text-sm text-slate-400">
              No chart data available for the current filters.
            </div>
          ) : chartMode === "status" ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                  onClick={(entry) =>
                    handleChartItemClick(entry as { name?: string })
                  }
                >
                  {statusChartData.map((entry) => (
                    <Cell key={entry.name} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={currentChartData}
                margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
                onClick={(state) => {
                  const chartState = state as unknown as {
                    activePayload?: Array<{ payload?: { name?: string } }>;
                  };

                  const activePayload = chartState.activePayload?.[0]?.payload;

                  if (activePayload) {
                    handleChartItemClick(activePayload);
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Table */}
      {renderTable()}

      {/* Pagination */}
      {filesTotal > filesPerPage && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing {(filePage - 1) * filesPerPage + 1} to{" "}
            {Math.min(filePage * filesPerPage, filesTotal)} of {filesTotal}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={filePage === 1}
              onClick={() => setFilePage((p) => p - 1)}
              className="border-slate-200 dark:border-slate-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={filePage * filesPerPage >= filesTotal}
              onClick={() => setFilePage((p) => p + 1)}
              className="border-slate-200 dark:border-slate-700"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ============================================================
          CREATE DIALOG
          ============================================================ */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-600" />
              Upload New File
            </DialogTitle>
            <DialogDescription>
              Upload a new file with metadata. All fields marked with * are required.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="file_upload" className="text-sm font-medium">
                File * {!editingFile && "(Select a file to upload)"}
              </Label>
              <Input
                id="file_upload"
                type="file"
                ref={fileInputRef}
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setSelectedFile(e.target.files[0]);
                  }
                }}
                className="h-10"
                accept="*/*"
              />
              {selectedFile && (
                <p className="text-xs text-green-600">
                  Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              )}
              {fileFormErrors.file && (
                <p className="text-xs text-red-500">{fileFormErrors.file}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="file_name" className="text-sm font-medium">
                File Name *
              </Label>
              <Input
                id="file_name"
                value={fileFormData.file_name || ""}
                onChange={(e) => setFileFormData({...fileFormData, file_name: e.target.value})}
                placeholder="Enter file name"
                className="h-10"
              />
              {fileFormErrors.file_name && (
                <p className="text-xs text-red-500">{fileFormErrors.file_name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="file_description" className="text-sm font-medium">Description</Label>
              <Textarea
                id="file_description"
                value={fileFormData.file_description || ""}
                onChange={(e) => setFileFormData({...fileFormData, file_description: e.target.value})}
                placeholder="Enter file description"
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-medium">Category</Label>
                <Input
                  id="category"
                  value={fileFormData.category || ""}
                  onChange={(e) => setFileFormData({...fileFormData, category: e.target.value})}
                  placeholder="Enter category"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sub_category" className="text-sm font-medium">Sub-Category</Label>
                <Input
                  id="sub_category"
                  value={fileFormData.sub_category || ""}
                  onChange={(e) => setFileFormData({...fileFormData, sub_category: e.target.value})}
                  placeholder="Enter sub-category"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="file_type" className="text-sm font-medium">File Type</Label>
                <Input
                  id="file_type"
                  value={fileFormData.file_type || ""}
                  onChange={(e) => setFileFormData({...fileFormData, file_type: e.target.value})}
                  placeholder="e.g., pdf, docx, jpg"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags" className="text-sm font-medium">Tags</Label>
                <Input
                  id="tags"
                  value={fileFormData.tags ? fileFormData.tags.join(", ") : ""}
                  onChange={(e) => setFileFormData({...fileFormData, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean)})}
                  placeholder="Enter tags separated by commas"
                  className="h-10"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeCreateDialog}>Cancel</Button>
            <Button onClick={handleCreate} disabled={fileSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
              {fileSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
              Upload File
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          EDIT DIALOG
          ============================================================ */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Pencil className="h-5 w-5 text-blue-600" />
              Edit File
            </DialogTitle>
            <DialogDescription>
              Update file metadata. You can optionally replace the file.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit_file_upload" className="text-sm font-medium">
                Replace File (Optional)
              </Label>
              <Input
                id="edit_file_upload"
                type="file"
                ref={fileInputRef}
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setSelectedFile(e.target.files[0]);
                  }
                }}
                className="h-10"
                accept="*/*"
              />
              {selectedFile && (
                <p className="text-xs text-green-600">
                  Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_file_name" className="text-sm font-medium">
                File Name *
              </Label>
              <Input
                id="edit_file_name"
                value={fileFormData.file_name || ""}
                onChange={(e) => setFileFormData({...fileFormData, file_name: e.target.value})}
                placeholder="Enter file name"
                className="h-10"
              />
              {fileFormErrors.file_name && (
                <p className="text-xs text-red-500">{fileFormErrors.file_name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_file_description" className="text-sm font-medium">Description</Label>
              <Textarea
                id="edit_file_description"
                value={fileFormData.file_description || ""}
                onChange={(e) => setFileFormData({...fileFormData, file_description: e.target.value})}
                placeholder="Enter file description"
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_category" className="text-sm font-medium">Category</Label>
                <Input
                  id="edit_category"
                  value={fileFormData.category || ""}
                  onChange={(e) => setFileFormData({...fileFormData, category: e.target.value})}
                  placeholder="Enter category"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_sub_category" className="text-sm font-medium">Sub-Category</Label>
                <Input
                  id="edit_sub_category"
                  value={fileFormData.sub_category || ""}
                  onChange={(e) => setFileFormData({...fileFormData, sub_category: e.target.value})}
                  placeholder="Enter sub-category"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_file_type" className="text-sm font-medium">File Type</Label>
                <Input
                  id="edit_file_type"
                  value={fileFormData.file_type || ""}
                  onChange={(e) => setFileFormData({...fileFormData, file_type: e.target.value})}
                  placeholder="e.g., pdf, docx, jpg"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_tags" className="text-sm font-medium">Tags</Label>
                <Input
                  id="edit_tags"
                  value={fileFormData.tags ? fileFormData.tags.join(", ") : ""}
                  onChange={(e) => setFileFormData({...fileFormData, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean)})}
                  placeholder="Enter tags separated by commas"
                  className="h-10"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="edit_is_archived"
                checked={fileFormData.is_archived || false}
                onCheckedChange={(v) => setFileFormData({...fileFormData, is_archived: v})}
              />
              <Label htmlFor="edit_is_archived" className="text-sm font-medium">Archived</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeEditDialog}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={fileSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
              {fileSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Update File
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          VIEW DIALOG
          ============================================================ */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600" />
              File Details
            </DialogTitle>
            <DialogDescription>
              Complete information about the file.
            </DialogDescription>
          </DialogHeader>

          {viewingFile && (
            <div className="space-y-4 py-4">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      {viewingFile.file_name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      {renderStatusBadge(viewingFile.is_archived)}
                      <Badge variant="outline" className="text-xs">
                        v{viewingFile.version}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Uploaded</div>
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {formatDateTime(viewingFile.created_at)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">File Type</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {viewingFile.file_type || "N/A"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">File Size</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {formatFileSize(viewingFile.file_size)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Category</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingFile.category || "N/A"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Sub-Category</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingFile.sub_category || "N/A"}
                  </div>
                </div>
              </div>

              {viewingFile.tags && viewingFile.tags.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Tags</Label>
                  <div className="flex flex-wrap gap-1">
                    {viewingFile.tags.map((tag, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-xs text-slate-600 dark:text-slate-300">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Description</Label>
                <div className="text-sm text-slate-900 dark:text-white p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                  {viewingFile.file_description || "No description provided."}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-slate-500">File URL</Label>
                <div className="text-sm text-blue-600 dark:text-blue-400 break-all">
                  <a href={viewingFile.file_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {viewingFile.file_url}
                  </a>
                </div>
              </div>

              {viewingFile.versions && viewingFile.versions.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs text-slate-500">Version History</Label>
                  <div className="space-y-1">
                    {viewingFile.versions.map((version, index) => (
                      <div key={index} className="flex items-center justify-between text-sm p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">v{version.version_number}</Badge>
                          <span className="text-slate-600 dark:text-slate-300">{formatDateTime(version.uploaded_at)}</span>
                          {version.notes && (
                            <span className="text-xs text-slate-400">- {version.notes}</span>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-blue-600 hover:text-blue-700"
                          onClick={() => window.open(version.file_url, '_blank')}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeViewDialog}>Close</Button>
            {viewingFile && (
              <Button 
                onClick={() => {
                  closeViewDialog();
                  openEditDialog(viewingFile);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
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
              Delete File
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this file? This action cannot be undone.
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

      {/* ============================================================
          VERSIONS LIST DIALOG
          ============================================================ */}
      <Dialog open={isVersionsListDialogOpen} onOpenChange={setIsVersionsListDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-blue-600" />
              Version History
            </DialogTitle>
            <DialogDescription>
              All versions of "{viewingFile?.file_name}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {fileVersions.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Clock className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                <p>No versions available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {fileVersions.map((version, index) => (
                  <motion.div
                    key={version.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                            v{version.version_number}
                          </Badge>
                          <span className="text-sm text-slate-500">{formatDateTime(version.uploaded_at)}</span>
                        </div>
                        {version.notes && (
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{version.notes}</p>
                        )}
                        <div className="text-xs text-slate-400 mt-1">
                          Size: {formatFileSize(version.file_size)}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => window.open(version.file_url, '_blank')}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                    {index === 0 && (
                      <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Latest Version
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeVersionsListDialog}>Close</Button>
            {viewingFile && (
              <Button 
                onClick={() => {
                  closeVersionsListDialog();
                  openVersionUploadDialog(viewingFile);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload New Version
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          VERSION UPLOAD DIALOG
          ============================================================ */}
      <Dialog open={isVersionDialogOpen} onOpenChange={setIsVersionDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-600" />
              Upload New Version
            </DialogTitle>
            <DialogDescription>
              Upload a new version of "{viewingFile?.file_name}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="version_file" className="text-sm font-medium">
                Select File *
              </Label>
              <Input
                id="version_file"
                type="file"
                ref={versionFileInputRef}
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setSelectedVersionFile(e.target.files[0]);
                  }
                }}
                className="h-10"
                accept="*/*"
              />
              {selectedVersionFile && (
                <p className="text-xs text-green-600">
                  Selected: {selectedVersionFile.name} ({formatFileSize(selectedVersionFile.size)})
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={closeVersionDialog}>Cancel</Button>
            <Button onClick={handleVersionUpload} disabled={fileSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
              {fileSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
              Upload Version
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default FileTrackingModule;