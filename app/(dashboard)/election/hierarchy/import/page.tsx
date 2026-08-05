"use client";

import { useState, useEffect } from "react";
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

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface ImportStatus {
  status: string;
  supported_operations: string[];
  required_columns: string[];
}

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function HierarchyImportPage() {
  // ========== STATE ==========
  const [status, setStatus] = useState<ImportStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [updateMode, setUpdateMode] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  // ========== API CALLS ==========

  const fetchStatus = async () => {
    try {
      const response = await hierarchyImportAPI.getStatus();
      setStatus(response);
    } catch (error) {
      console.error("Error fetching import status:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  // ========== FILE HANDLERS ==========

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    setImportResult(null);
    setError(null);
  };

  const handleImport = async (type: "excel" | "csv") => {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    setUploading(true);
    setProgress(0);
    setImportResult(null);
    setError(null);

    try {
      // Simulate progress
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
        response = await hierarchyImportAPI.importExcel(selectedFile, updateMode);
      } else {
        response = await hierarchyImportAPI.importCSV(selectedFile, updateMode);
      }

      clearInterval(progressInterval);
      setProgress(100);
      setImportResult(response);
      setSelectedFile(null);
      // Reset file input
      const fileInput = document.getElementById("file-upload") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (err: any) {
      console.error("Import error:", err);
      setError(err.response?.data?.detail || "Import failed. Please check your file.");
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
    } catch (error) {
      console.error("Error downloading template:", error);
      setError("Failed to download template.");
    }
  };

  const resetImport = () => {
    setImportResult(null);
    setError(null);
    setSelectedFile(null);
    setProgress(0);
    const fileInput = document.getElementById("file-upload") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  // ========== RENDER ==========

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Hierarchy Import
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Import Assembly, Blocks, Panchayat Wards, and Polling Booths
          </p>
        </div>
        <Button variant="outline" onClick={fetchStatus} className="h-10">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Status
        </Button>
      </div>

      {/* ===== STATUS CARD ===== */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Import Service Status</CardTitle>
          <CardDescription>Current status of the import service</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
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
                  {status.supported_operations?.length || 0} operations available
                </span>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Required Columns:
                </p>
                <div className="flex flex-wrap gap-1">
                  {status.required_columns?.map((col) => (
                    <Badge key={col} variant="outline" className="font-mono text-xs">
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
              <CardTitle className="text-base font-semibold">Import Data</CardTitle>
              <CardDescription>
                Upload Excel or CSV file with hierarchy data
              </CardDescription>
            </div>
            <Button variant="outline" onClick={handleDownloadTemplate} className="h-9">
              <Download className="h-4 w-4 mr-2" />
              Download Template
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="excel" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="excel">Excel (.xlsx)</TabsTrigger>
              <TabsTrigger value="csv">CSV (.csv)</TabsTrigger>
            </TabsList>

            <TabsContent value="excel" className="space-y-4 pt-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                <FileSpreadsheet className="h-12 w-12 mx-auto text-slate-400 mb-3" />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {selectedFile ? selectedFile.name : "Click to select or drag and drop"}
                </p>
                <p className="text-xs text-slate-400 mt-1">Supported: .xlsx, .xls</p>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="mt-3 cursor-pointer"
                  disabled={uploading}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="update-mode"
                  checked={updateMode}
                  onCheckedChange={setUpdateMode}
                  disabled={uploading}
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
                className="w-full"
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
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                <FileText className="h-12 w-12 mx-auto text-slate-400 mb-3" />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {selectedFile ? selectedFile.name : "Click to select or drag and drop"}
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
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="update-mode-csv"
                  checked={updateMode}
                  onCheckedChange={setUpdateMode}
                  disabled={uploading}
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
                className="w-full"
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
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Import Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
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
                <pre className="text-xs mt-2 whitespace-pre-wrap">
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
          <CardTitle className="text-base font-semibold">Template Reference</CardTitle>
          <CardDescription>Required and optional columns for import</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Required Columns *
              </p>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  country_code
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  state_code
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  pc_district_code
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  assembly_code
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  assembly_name
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  block_code
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  block_name
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  panchayat_ward_code
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  panchayat_ward_name
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  booth_code
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  booth_name
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  booth_number
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Optional Columns
              </p>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  assembly_number
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  constituency_type
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  assembly_population
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  block_number
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  block_type
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  block_area
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  ward_number
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  pincode
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  ward_population
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  address
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  latitude
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  longitude
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  polling_station_type
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  booth_capacity
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  facilities
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  is_accessible
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}