"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Upload,
  Download,
  FileSpreadsheet,
  FileText,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Info,
  Loader2,
  X,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { hierarchyImportAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ImportStatus {
  status: string;
  supported_operations: string[];
  required_columns: string[];
}

const StatusSkeleton = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-6 w-24 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse" />
        <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
      </div>
      <div>
        <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-2 animate-pulse" />
        <div className="flex flex-wrap gap-1">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-6 w-16 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default function HierarchyImportPage() {
  const [status, setStatus] = useState<ImportStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [updateMode, setUpdateMode] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await hierarchyImportAPI.getStatus();
      setStatus(response);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching import status:", error);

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
        setError("❌ Failed to load import status. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load import status. Please refresh.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchStatus();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchStatus]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    setImportResult(null);
    setImportError(null);
  };

  const handleImport = async (type: "excel" | "csv") => {
    if (!selectedFile) {
      setImportError("Please select a file first.");
      toast.error("No File Selected", {
        description: "Please select a file to import.",
      });
      return;
    }

    setUploading(true);
    setProgress(0);
    setImportResult(null);
    setImportError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);

      let response;
      if (type === "excel") {
        response = await hierarchyImportAPI.importExcel(
          selectedFile,
          updateMode,
        );
      } else {
        response = await hierarchyImportAPI.importCSV(selectedFile, updateMode);
      }

      clearInterval(progressInterval);
      setProgress(100);

      if (response?.message || response?.success) {
        setImportResult(response);
        toast.success("Import Successful", {
          description: response?.message || "Data imported successfully.",
        });
      } else {
        setImportResult(response);
        toast.success("Import Completed", {
          description: "Data has been processed.",
        });
      }

      setSelectedFile(null);
      const fileInput = document.getElementById(
        "file-upload",
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
      const fileInputCsv = document.getElementById(
        "file-upload-csv",
      ) as HTMLInputElement;
      if (fileInputCsv) fileInputCsv.value = "";
    } catch (err: any) {
      console.error("Import error:", err);
      const errorMsg =
        err.response?.data?.detail || "Import failed. Please check your file.";
      setImportError(errorMsg);
      toast.error("Import Failed", {
        description: errorMsg,
      });
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const blob = await hierarchyImportAPI.downloadTemplate();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "assembly_blocks_import_template.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Template Downloaded", {
        description: "Template downloaded successfully.",
      });
    } catch (error) {
      console.error("Error downloading template:", error);
      toast.error("Download Failed", {
        description: "Could not download template. Please try again.",
      });
    }
  };

  const resetImport = () => {
    setImportResult(null);
    setImportError(null);
    setSelectedFile(null);
    setProgress(0);
    const fileInput = document.getElementById(
      "file-upload",
    ) as HTMLInputElement;
    if (fileInput) fileInput.value = "";
    const fileInputCsv = document.getElementById(
      "file-upload-csv",
    ) as HTMLInputElement;
    if (fileInputCsv) fileInputCsv.value = "";
  };

  const clearFile = () => {
    setSelectedFile(null);
    setImportError(null);
    const fileInput = document.getElementById(
      "file-upload",
    ) as HTMLInputElement;
    if (fileInput) fileInput.value = "";
    const fileInputCsv = document.getElementById(
      "file-upload-csv",
    ) as HTMLInputElement;
    if (fileInputCsv) fileInputCsv.value = "";
  };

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
            Hierarchy Import
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Import Assembly, Blocks, Panchayat Wards, and Polling Booths
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => fetchStatus()}
          className="h-10 cursor-pointer"
          disabled={loading}
        >
          <RefreshCw
            className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
          />
          Refresh Status
        </Button>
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
              onClick={() => fetchStatus()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== STATUS CARD ===== */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Import Service Status
          </CardTitle>
          <CardDescription>
            Current status of the import service
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <StatusSkeleton />
          ) : status ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge
                  className={
                    status.status === "healthy"
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                  }
                >
                  {status.status === "healthy" ? "✅ Healthy" : "⚠️ Issues"}
                </Badge>
                <span className="text-sm text-slate-500">
                  {status.supported_operations?.length || 0} operations
                  available
                </span>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Required Columns:
                </p>
                <div className="flex flex-wrap gap-1">
                  {status.required_columns?.map((col) => (
                    <Badge
                      key={col}
                      variant="outline"
                      className="font-mono text-xs"
                    >
                      {col}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Unable to fetch status.</p>
          )}
        </CardContent>
      </Card>

      {/* ===== IMPORT SECTION ===== */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-base font-semibold">
                Import Data
              </CardTitle>
              <CardDescription>
                Upload Excel or CSV file with hierarchy data
              </CardDescription>
            </div>
            <Button
              variant="outline"
              onClick={handleDownloadTemplate}
              className="h-9 cursor-pointer"
            >
              <Download className="h-4 w-4 mr-2" />
              Download Template
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="excel" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="excel" className="cursor-pointer">
                Excel (.xlsx)
              </TabsTrigger>
              <TabsTrigger value="csv" className="cursor-pointer">
                CSV (.csv)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="excel" className="space-y-4 pt-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-6 text-center hover:border-red-500/50 transition-colors relative">
                <FileSpreadsheet className="h-12 w-12 mx-auto text-slate-400 mb-3" />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {selectedFile
                    ? selectedFile.name
                    : "Click to select or drag and drop"}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supported: .xlsx, .xls
                </p>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="mt-3 cursor-pointer"
                  disabled={uploading}
                />
                {selectedFile && (
                  <button
                    type="button"
                    onClick={clearFile}
                    className="absolute top-2 right-2 text-slate-400 hover:text-red-500 transition-colors cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="update-mode"
                  checked={updateMode}
                  onCheckedChange={setUpdateMode}
                  disabled={uploading}
                  className="cursor-pointer"
                />
                <Label htmlFor="update-mode" className="cursor-pointer">
                  Update existing records
                </Label>
                <span className="text-xs text-slate-400 ml-2">
                  (If unchecked, existing records will be skipped)
                </span>
              </div>

              <Button
                onClick={() => handleImport("excel")}
                disabled={!selectedFile || uploading}
                className="w-full bg-red-600 hover:bg-red-700 cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Import Excel
                  </>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="csv" className="space-y-4 pt-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-6 text-center hover:border-red-500/50 transition-colors relative">
                <FileText className="h-12 w-12 mx-auto text-slate-400 mb-3" />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {selectedFile
                    ? selectedFile.name
                    : "Click to select or drag and drop"}
                </p>
                <p className="text-xs text-slate-400 mt-1">Supported: .csv</p>
                <Input
                  id="file-upload-csv"
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="mt-3 cursor-pointer"
                  disabled={uploading}
                />
                {selectedFile && (
                  <button
                    type="button"
                    onClick={clearFile}
                    className="absolute top-2 right-2 text-slate-400 hover:text-red-500 transition-colors cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="update-mode-csv"
                  checked={updateMode}
                  onCheckedChange={setUpdateMode}
                  disabled={uploading}
                  className="cursor-pointer"
                />
                <Label htmlFor="update-mode-csv" className="cursor-pointer">
                  Update existing records
                </Label>
                <span className="text-xs text-slate-400 ml-2">
                  (If unchecked, existing records will be skipped)
                </span>
              </div>

              <Button
                onClick={() => handleImport("csv")}
                disabled={!selectedFile || uploading}
                className="w-full bg-red-600 hover:bg-red-700 cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Import CSV
                  </>
                )}
              </Button>
            </TabsContent>
          </Tabs>

          {/* Progress */}
          {uploading && (
            <div className="mt-4">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-slate-400 mt-1 text-center">
                Importing... {progress}%
              </p>
            </div>
          )}

          {/* Error */}
          {importError && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Import Failed</AlertTitle>
              <AlertDescription>{importError}</AlertDescription>
            </Alert>
          )}

          {/* Success Result */}
          {importResult && (
            <Alert className="mt-4 border-green-200 bg-green-50 dark:border-green-900/30 dark:bg-green-950/20">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-800 dark:text-green-400">
                Import Successful!
              </AlertTitle>
              <AlertDescription className="text-green-700 dark:text-green-300">
                <pre className="text-xs mt-2 whitespace-pre-wrap max-h-60 overflow-auto">
                  {JSON.stringify(importResult, null, 2)}
                </pre>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* ===== REQUIRED COLUMNS REFERENCE ===== */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Template Reference
          </CardTitle>
          <CardDescription>
            Required and optional columns for import
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Required Columns <span className="text-red-500">*</span>
              </p>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                {[
                  "country_code",
                  "state_code",
                  "pc_district_code",
                  "assembly_code",
                  "assembly_name",
                  "block_code",
                  "block_name",
                  "panchayat_ward_code",
                  "panchayat_ward_name",
                  "booth_code",
                  "booth_name",
                  "booth_number",
                ].map((col) => (
                  <li key={col} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                    <span className="font-mono text-xs">{col}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Optional Columns
              </p>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                {[
                  "assembly_number",
                  "constituency_type",
                  "assembly_population",
                  "block_number",
                  "block_type",
                  "block_area",
                  "ward_number",
                  "pincode",
                  "ward_population",
                  "address",
                  "latitude",
                  "longitude",
                  "polling_station_type",
                  "booth_capacity",
                  "facilities",
                  "is_accessible",
                ].map((col) => (
                  <li key={col} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0" />
                    <span className="font-mono text-xs">{col}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
