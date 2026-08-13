

// app/(dashboard)/election/surveksha-anudan/page.tsx

"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Search,
  Eye,
  Upload,
  Download,
  FileSpreadsheet,
  FileText,
  File,
  X,
  Loader2,
  TrendingUp,
  Users,
  Wallet,
  PieChart as PieChartIcon,
  BarChart3,
  LineChart as LineChartIcon,
  AlertCircle,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Filter,
  Printer,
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
import {
  clientRoleAPI,
  svekshaAnudanAPI,
  flatHierarchyAPI,
} from "@/app/services/api";
import type { ClientRoleResponse, FlatHierarchyItem } from "@/app/services/api";
import type {
  SvekshaAnudanBeneficiary,
  SvekshaAnudanDashboardResponse,
  SvekshaAnudanFilterParams,
  CreateSvekshaAnudanBeneficiaryData,
  UpdateSvekshaAnudanBeneficiaryData,
  SvekshaAnudanPieData,
  SvekshaAnudanLineData,
  SvekshaAnudanBarData,
  SvekshaAnudanDashboardParams,
} from "@/app/types/sveksha-anudan";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";

// ============================================================
// STATUS BADGE COMPONENT
// ============================================================

const StatusBadge = ({ status }: { status?: string }) => {
  const statusMap: Record<string, { label: string; className: string }> = {
    Sanctioned: {
      label: "Sanctioned",
      className:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    },
    Distributed: {
      label: "Distributed",
      className:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    },
    "Partially Distributed": {
      label: "Partially Distributed",
      className:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    },
    Pending: {
      label: "Pending",
      className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    },
  };

  const statusInfo = statusMap[status || "Pending"] || statusMap.Pending;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}
    >
      {statusInfo.label}
    </span>
  );
};

// ============================================================
// ROLE BADGE COMPONENT
// ============================================================

// Role badge component
const RoleBadge = ({ role }: { role?: string }) => {
  const roleMap: Record<string, { label: string; className: string }> = {
    'MLA': { label: 'MLA', className: 'bg-green-100 text-green-800' },
    'MLA_MINISTER': { label: 'MLA Minister', className: 'bg-purple-100 text-purple-800' },
    'MP': { label: 'MP', className: 'bg-blue-100 text-blue-800' },
    'MP_MINISTER': { label: 'MP Minister', className: 'bg-indigo-100 text-indigo-800' },
    'PRESIDENT': { label: 'Party President', className: 'bg-amber-100 text-amber-800' },
    'OTHER': { label: 'Other', className: 'bg-gray-100 text-gray-800' },
    'PLATFORM_ADMIN': { label: 'Platform Admin', className: 'bg-red-100 text-red-800' },
    'CLIENT_ADMIN': { label: 'Client Admin', className: 'bg-cyan-100 text-cyan-800' },
    'CLIENT_USER': { label: 'Client User', className: 'bg-slate-100 text-slate-800' },
  };

  const roleInfo = roleMap[role || 'OTHER'] || roleMap.OTHER;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleInfo.className}`}>
      {roleInfo.label}
    </span>
  );
};

// ============================================================
// CHART COLORS
// ============================================================

const CHART_COLORS = {
  Education: "#4CAF50",
  Medical: "#2196F3",
  Marriage: "#FF9800",
  Agriculture: "#8BC34A",
  Women: "#E91E63",
  "Senior Citizen": "#9C27B0",
  Disability: "#FF5722",
  Emergency: "#F44336",
  Other: "#78909C",
};

const PIE_COLORS = [
  "#4CAF50",
  "#2196F3",
  "#FF9800",
  "#8BC34A",
  "#E91E63",
  "#9C27B0",
  "#FF5722",
  "#F44336",
  "#78909C",
];

// ============================================================
// TABLE SKELETON
// ============================================================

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
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
              className="h-5 w-20 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell className="text-right">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
              className="h-8 w-24 bg-slate-200 dark:bg-slate-700 rounded ml-auto"
            />
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};

// ============================================================
// KPI CARD SKELETON
// ============================================================

const KpiCardSkeleton = () => {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
            />
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              className="h-8 w-20 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </div>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
            className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-full"
          />
        </div>
      </CardContent>
    </Card>
  );
};

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Clean payload by converting empty strings to null
 * This matches what the backend expects
 */
const cleanPayload = (data: any) => {
  const cleaned: any = {};
  
  for (const key in data) {
    const value = data[key];
    
    // Skip undefined or empty strings - set to null
    if (value === undefined || value === null || value === '') {
      cleaned[key] = null;
    }
    // Handle numeric fields
    else if (key === 'funds') {
      cleaned[key] = typeof value === 'number' ? value : Number(value) || 0;
    }
    // Handle age as string or null
    else if (key === 'age') {
      cleaned[key] = value ? String(value) : null;
    }
    // Keep all other values as-is
    else {
      cleaned[key] = value;
    }
  }
  
  return cleaned;
};

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function SvekshaAnudanPage() {
  // ============================================================
  // CLIENT ROLE STATE
  // ============================================================
  const [clientRole, setClientRole] = useState<ClientRoleResponse | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);

  // ============================================================
  // TABS & SCOPE
  // ============================================================
  const [activeTab, setActiveTab] = useState<string>("");
  const [currentScope, setCurrentScope] = useState<string>("all");

  // Tab → Scope Mapping
  const tabScopeMap: Record<string, string> = {
    "State Projects": "state",
    "Assembly Projects": "assembly",
    "Country Projects": "country",
    "Parliament Projects": "pc_district",
    "Party Projects": "all",
    "All Projects": "all",
  };
  // Get the scope for a tab
  const getScopeForTab = (tab: string): string => {
    return tabScopeMap[tab] || 'all';
  };

  // ============================================================
  // HIERARCHY DATA
  // ============================================================
  const [hierarchyData, setHierarchyData] = useState<{
    states: FlatHierarchyItem[];
    pc_districts: FlatHierarchyItem[];
    assemblies: FlatHierarchyItem[];
    blocks: FlatHierarchyItem[];
    panchayat_wards: FlatHierarchyItem[];
    polling_booths: FlatHierarchyItem[];
  }>({
    states: [],
    pc_districts: [],
    assemblies: [],
    blocks: [],
    panchayat_wards: [],
    polling_booths: [],
  });

  // ============================================================
  // DASHBOARD STATE
  // ============================================================
  const [dashboard, setDashboard] = useState<SvekshaAnudanDashboardResponse | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  // ============================================================
  // BENEFICIARIES STATE
  // ============================================================
  const [beneficiaries, setBeneficiaries] = useState<SvekshaAnudanBeneficiary[]>([]);
  const [totalBeneficiaries, setTotalBeneficiaries] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingBeneficiaries, setLoadingBeneficiaries] = useState(true);
  const itemsPerPage = 10;

  // ============================================================
  // FILTERS STATE
  // ============================================================
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    category: "",
    pc_district_id: "",
    assembly_id: "",
    block_id: "",
    panchayat_ward_id: "",
    booth_id: "",
    financial_year: "",
  });

  // ============================================================
  // MODAL STATES
  // ============================================================
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<SvekshaAnudanBeneficiary | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ============================================================
  // FORM DATA - REMOVED block_id
  // ============================================================
  const [formData, setFormData] = useState<CreateSvekshaAnudanBeneficiaryData>({
    client_code: "",
    voter_id: "",
    anudan_id: "",
    description: "",
    category: "",
    funds: 0,
    assembly_id: "",
    ac_no: "",
    ac_name: "",
    booth_id: "",
    booth_no: "",
    booth_name_other: "",
    booth_name_english: "",
    panchayat_ward_id: "",
    pc_district_id: "",
    // block_id: "", // REMOVED - Not in API schema
    section_no: "",
    section_name_other: "",
    section_name_english: "",
    sno: "",
    name_other: "",
    name_english: "",
    relation_type: "",
    relation_name_other: "",
    relation_name_english: "",
    gender: "",
    house_no_other: "",
    house_no_english: "",
    age: undefined,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // ============================================================
  // CATEGORY OPTIONS
  // ============================================================
  const CATEGORIES = [
    "Education",
    "Medical",
    "Marriage",
    "Agriculture",
    "Women",
    "Senior Citizen",
    "Disability",
    "Emergency",
    "Other",
  ];

  const FINANCIAL_YEARS = [
    "2022-23",
    "2023-24",
    "2024-25",
    "2025-26",
    "2026-27",
    "2027-28",
  ];

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchClientRole = async () => {
    try {
      setLoadingRole(true);
      const role = await clientRoleAPI.getMyRole();
      setClientRole(role);

      // Set default tab
      if (role.tabs.length > 0) {
        setActiveTab(role.tabs[0]);
        setCurrentScope(tabScopeMap[role.tabs[0]] || "all");
      }
    } catch (error: any) {
      console.error("Error fetching client role:", error);
      toast.error("Failed to load user role", {
        description: "Please refresh the page.",
      });
    } finally {
      setLoadingRole(false);
    }
  };

  const fetchHierarchyData = async () => {
    try {
      const response = await flatHierarchyAPI.getFlatHierarchy(true);
      setHierarchyData({
        states: response.states || [],
        pc_districts: response.pc_districts || [],
        assemblies: response.assemblies || [],
        blocks: response.blocks || [],
        panchayat_wards: response.panchayat_wards || [],
        polling_booths: response.polling_booths || [],
      });
    } catch (error) {
      console.error("Error fetching hierarchy data:", error);
    }
  };

  const fetchDashboard = async (scope: string = currentScope) => {
    try {
      setLoadingDashboard(true);
      const params: SvekshaAnudanDashboardParams = {
        scope: scope,
        category: filters.category || undefined,
        pc_district_id: filters.pc_district_id || undefined,
        assembly_id: filters.assembly_id || undefined,
        //block_id: filters.block_id || undefined,
        panchayat_ward_id: filters.panchayat_ward_id || undefined,
        booth_id: filters.booth_id || undefined,
        search: searchTerm || undefined,
        financial_year: filters.financial_year || undefined,
        months: 12,
        years: 5,
        recent_limit: 10,
      };
      const data = await svekshaAnudanAPI.getDashboard(params);
      setDashboard(data);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      toast.error("Failed to load dashboard", {
        description: "Please refresh the page.",
      });
    } finally {
      setLoadingDashboard(false);
    }
  };

  const fetchBeneficiaries = async (scope: string = currentScope, page: number = 1) => {
    try {
      setLoadingBeneficiaries(true);
      const params: SvekshaAnudanFilterParams = {
        scope: scope,
        skip: (page - 1) * itemsPerPage,
        limit: itemsPerPage,
        search: searchTerm || undefined,
        category: filters.category || undefined,
        pc_district_id: filters.pc_district_id || undefined,
        assembly_id: filters.assembly_id || undefined,
        //block_id: filters.block_id || undefined,
        panchayat_ward_id: filters.panchayat_ward_id || undefined,
        booth_id: filters.booth_id || undefined,
        financial_year: filters.financial_year || undefined,
        sort_by: "created_at",
        order: "desc",
      };
      const response = await svekshaAnudanAPI.getBeneficiaries(params);
      setBeneficiaries(response.data || []);
      setTotalBeneficiaries(response.total || 0);
    } catch (error) {
      console.error("Error fetching beneficiaries:", error);
      toast.error("Failed to load beneficiaries", {
        description: "Please refresh the page.",
      });
      setBeneficiaries([]);
      setTotalBeneficiaries(0);
    } finally {
      setLoadingBeneficiaries(false);
    }
  };

  // ============================================================
  // EFFECTS
  // ============================================================

  useEffect(() => {
    fetchClientRole();
    fetchHierarchyData();
  }, []);

  useEffect(() => {
    if (clientRole && activeTab) {
      const scope = tabScopeMap[activeTab] || "all";
      setCurrentScope(scope);
      fetchDashboard(scope);
      fetchBeneficiaries(scope, 1);
      setCurrentPage(1);
    }
  }, [activeTab, clientRole]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (clientRole && activeTab) {
        fetchBeneficiaries(currentScope, 1);
        fetchDashboard(currentScope);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Filter changes
  useEffect(() => {
    if (clientRole && activeTab) {
      fetchBeneficiaries(currentScope, 1);
      fetchDashboard(currentScope);
    }
  }, [filters]);

  // ============================================================
  // HANDLER FUNCTIONS
  // ============================================================

  const handleTabChange = (tab: string) => {
    const scope = tabScopeMap[tab] || 'all';
    setActiveTab(tab);
    setCurrentScope(scope);
    
    // Reset pagination to page 1
    setCurrentPage(1);
    
    // Fetch data with new scope
    fetchDashboard(scope);
    fetchBeneficiaries(scope, 1);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilters({
      category: "",
      pc_district_id: "",
      assembly_id: "",
      block_id: "",
      panchayat_ward_id: "",
      booth_id: "",
      financial_year: "",
    });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchBeneficiaries(currentScope, page);
  };

  // ============================================================
  // CRUD HANDLERS
  // ============================================================

  const handleCreateBeneficiary = async () => {
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      
      // Build the payload - ONLY include fields that are in the API schema
      const data: any = {
        client_code: clientRole?.client_code || "",
        voter_id: formData.voter_id || null,
        anudan_id: formData.anudan_id?.trim() || "",
        description: formData.description || "",
        category: formData.category || "",
        funds: Number(formData.funds) || 0,
      };

      // Only add optional fields if they have values (and are in the schema)
      if (formData.assembly_id) data.assembly_id = formData.assembly_id;
      if (formData.ac_no) data.ac_no = formData.ac_no;
      if (formData.ac_name) data.ac_name = formData.ac_name;
      if (formData.booth_id) data.booth_id = formData.booth_id;
      if (formData.booth_no) data.booth_no = formData.booth_no;
      if (formData.booth_name_other) data.booth_name_other = formData.booth_name_other;
      if (formData.booth_name_english) data.booth_name_english = formData.booth_name_english;
      if (formData.panchayat_ward_id) data.panchayat_ward_id = formData.panchayat_ward_id;
      if (formData.pc_district_id) data.pc_district_id = formData.pc_district_id;
      if (formData.section_no) data.section_no = formData.section_no;
      if (formData.section_name_other) data.section_name_other = formData.section_name_other;
      if (formData.section_name_english) data.section_name_english = formData.section_name_english;
      if (formData.sno) data.sno = formData.sno;
      if (formData.name_other) data.name_other = formData.name_other;
      if (formData.name_english) data.name_english = formData.name_english;
      if (formData.relation_type) data.relation_type = formData.relation_type;
      if (formData.relation_name_other) data.relation_name_other = formData.relation_name_other;
      if (formData.relation_name_english) data.relation_name_english = formData.relation_name_english;
      if (formData.gender) data.gender = formData.gender;
      if (formData.house_no_other) data.house_no_other = formData.house_no_other;
      if (formData.house_no_english) data.house_no_english = formData.house_no_english;
      if (formData.age) data.age = Number(formData.age);
      
      // ⚠️ DO NOT include block_id - it's not in the schema!

      console.log('📤 Sending payload:', JSON.stringify(data, null, 2));
      
      await svekshaAnudanAPI.createBeneficiary(data);
      
      toast.success("Beneficiary Created", {
        description: "Beneficiary has been created successfully.",
      });
      setIsCreateModalOpen(false);
      resetForm();
      fetchBeneficiaries(currentScope, currentPage);
      fetchDashboard(currentScope);
    } catch (error: any) {
      console.error('❌ Error:', error);
      if (error.response?.data) {
        console.error('Server response:', error.response.data);
        
        // Show the actual error
        let errorMessage = "Please check your input.";
        if (error.response.data.errors && Array.isArray(error.response.data.errors)) {
          errorMessage = error.response.data.errors.map((err: any) => 
            `${err.loc?.join('.') || 'field'}: ${err.msg || err.message}`
          ).join('\n');
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        }
        
        toast.error("Creation Failed", {
          description: errorMessage,
        });
      } else {
        toast.error("Creation Failed", {
          description: "An unexpected error occurred. Please try again.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateBeneficiary = async () => {
    if (!selectedBeneficiary || !validateForm()) return;

    try {
      setIsSubmitting(true);
      
      const rawData = {
        client_code: clientRole?.client_code || "",
        voter_id: formData.voter_id || "",
        anudan_id: formData.anudan_id?.trim() || "",
        description: formData.description || "",
        category: formData.category || "",
        funds: formData.funds || 0,
        assembly_id: formData.assembly_id || "",
        ac_no: formData.ac_no || "",
        ac_name: formData.ac_name || "",
        booth_id: formData.booth_id || "",
        booth_no: formData.booth_no || "",
        booth_name_other: formData.booth_name_other || "",
        booth_name_english: formData.booth_name_english || "",
        panchayat_ward_id: formData.panchayat_ward_id || "",
        pc_district_id: formData.pc_district_id || "",
        // block_id: formData.block_id || "", // REMOVED
        section_no: formData.section_no || "",
        section_name_other: formData.section_name_other || "",
        section_name_english: formData.section_name_english || "",
        sno: formData.sno || "",
        name_other: formData.name_other || "",
        name_english: formData.name_english || "",
        relation_type: formData.relation_type || "",
        relation_name_other: formData.relation_name_other || "",
        relation_name_english: formData.relation_name_english || "",
        gender: formData.gender || "",
        house_no_other: formData.house_no_other || "",
        house_no_english: formData.house_no_english || "",
        age: formData.age || undefined,
      };

      const cleanedData = cleanPayload(rawData);
      
      console.log('📤 Updating payload:', JSON.stringify(cleanedData, null, 2));
      
      const data: UpdateSvekshaAnudanBeneficiaryData = cleanedData;
      await svekshaAnudanAPI.updateBeneficiary(selectedBeneficiary.id, data);
      
      toast.success("Beneficiary Updated", {
        description: "Beneficiary has been updated successfully.",
      });
      setIsEditModalOpen(false);
      resetForm();
      setSelectedBeneficiary(null);
      fetchBeneficiaries(currentScope, currentPage);
      fetchDashboard(currentScope);
    } catch (error: any) {
      console.error("❌ Error updating beneficiary:", error);
      if (error.response?.data) {
        toast.error("Update Failed", {
          description: error.response.data.detail || "Please try again.",
        });
      } else {
        toast.error("Update Failed", {
          description: "An unexpected error occurred. Please try again.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBeneficiary = async () => {
    if (!deletingId) return;

    try {
      await svekshaAnudanAPI.deleteBeneficiary(deletingId);
      toast.success("Beneficiary Deleted", {
        description: "Beneficiary has been deleted successfully.",
      });
      setIsDeleteModalOpen(false);
      setDeletingId(null);
      fetchBeneficiaries(currentScope, currentPage);
      fetchDashboard(currentScope);
    } catch (error: any) {
      console.error("Error deleting beneficiary:", error);
      toast.error("Deletion Failed", {
        description: error.response?.data?.detail || "Please try again.",
      });
    }
  };

  const handleImportBeneficiaries = async () => {
    if (!importFile) {
      toast.error("No File Selected", {
        description: "Please select an Excel file to import.",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await svekshaAnudanAPI.importBeneficiaries(importFile);
      setImportResult(result);
      toast.success("Import Complete", {
        description: `${result.beneficiaries_created} beneficiaries imported.`,
      });
      fetchBeneficiaries(currentScope, 1);
      fetchDashboard(currentScope);
    } catch (error: any) {
      console.error("Error importing beneficiaries:", error);
      toast.error("Import Failed", {
        description: error.response?.data?.detail || "Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExport = async (type: "excel" | "csv" | "pdf") => {
    try {
      const params: SvekshaAnudanFilterParams = {
        scope: currentScope,
        search: searchTerm || undefined,
        category: filters.category || undefined,
        pc_district_id: filters.pc_district_id || undefined,
        assembly_id: filters.assembly_id || undefined,
       // block_id: filters.block_id || undefined,
        panchayat_ward_id: filters.panchayat_ward_id || undefined,
        booth_id: filters.booth_id || undefined,
        financial_year: filters.financial_year || undefined,
      };

      let blob: Blob;
      let fileName: string;

      switch (type) {
        case "excel":
          blob = await svekshaAnudanAPI.exportExcel(params);
          fileName = `beneficiaries_${new Date().toISOString().split("T")[0]}.xlsx`;
          break;
        case "csv":
          blob = await svekshaAnudanAPI.exportCSV(params);
          fileName = `beneficiaries_${new Date().toISOString().split("T")[0]}.csv`;
          break;
        case "pdf":
          blob = await svekshaAnudanAPI.exportPDF(params);
          fileName = `beneficiaries_${new Date().toISOString().split("T")[0]}.pdf`;
          break;
      }

      // Download file
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Export Complete", {
        description: `File downloaded: ${fileName}`,
      });
    } catch (error: any) {
      console.error(`Error exporting ${type}:`, error);
      toast.error("Export Failed", {
        description: error.response?.data?.detail || "Please try again.",
      });
    }
  };

  // ============================================================
  // FORM HELPERS - REMOVED block_id validation
  // ============================================================

  const validateForm = () => {
    const errors: Record<string, string> = {};

    // Required fields
    if (!formData.anudan_id?.trim()) {
      errors.anudan_id = "Anudan ID is required";
    }
    if (!formData.category) {
      errors.category = "Category is required";
    }
    if (!formData.funds || formData.funds <= 0) {
      errors.funds = "Funds must be greater than 0";
    }
    // block_id validation removed - not in API schema

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      client_code: clientRole?.client_code || "",
      voter_id: "",
      anudan_id: "",
      description: "",
      category: "",
      funds: 0,
      assembly_id: "",
      ac_no: "",
      ac_name: "",
      booth_id: "",
      booth_no: "",
      booth_name_other: "",
      booth_name_english: "",
      panchayat_ward_id: "",
      pc_district_id: "",
      // block_id: "", // REMOVED
      section_no: "",
      section_name_other: "",
      section_name_english: "",
      sno: "",
      name_other: "",
      name_english: "",
      relation_type: "",
      relation_name_other: "",
      relation_name_english: "",
      gender: "",
      house_no_other: "",
      house_no_english: "",
      age: undefined,
    });
    setFormErrors({});
  };

  const openEditModal = (beneficiary: SvekshaAnudanBeneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setFormData({
      client_code: beneficiary.client_code || "",
      voter_id: beneficiary.voter_id || "",
      anudan_id: beneficiary.anudan_id || "",
      description: beneficiary.description || "",
      category: beneficiary.category || "",
      funds: beneficiary.funds || 0,
      assembly_id: beneficiary.assembly_id || "",
      ac_no: beneficiary.ac_no || "",
      ac_name: beneficiary.ac_name || "",
      // block_id: beneficiary.block_id || "", // REMOVED
      booth_id: beneficiary.booth_id || "",
      booth_no: beneficiary.booth_no || "",
      booth_name_other: beneficiary.booth_name_other || "",
      booth_name_english: beneficiary.booth_name_english || "",
      panchayat_ward_id: beneficiary.panchayat_ward_id || "",
      pc_district_id: beneficiary.pc_district_id || "",
      section_no: beneficiary.section_no || "",
      section_name_other: beneficiary.section_name_other || "",
      section_name_english: beneficiary.section_name_english || "",
      sno: beneficiary.sno || "",
      name_other: beneficiary.name_other || "",
      name_english: beneficiary.name_english || "",
      relation_type: beneficiary.relation_type || "",
      relation_name_other: beneficiary.relation_name_other || "",
      relation_name_english: beneficiary.relation_name_english || "",
      gender: beneficiary.gender || "",
      house_no_other: beneficiary.house_no_other || "",
      house_no_english: beneficiary.house_no_english || "",
      age: beneficiary.age || undefined,
    });
    setIsEditModalOpen(true);
  };

  const openViewModal = (beneficiary: SvekshaAnudanBeneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setIsViewModalOpen(true);
  };

  // ============================================================
  // RENDER FUNCTIONS
  // ============================================================

  const renderKpiCards = () => {
    if (loadingDashboard) {
      return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <KpiCardSkeleton key={i} />
          ))}
        </div>
      );
    }

    if (!dashboard) return null;

    const { kpis } = dashboard;

    const kpiData = [
      {
        title: "Total Distribution",
        value: `₹${(kpis.total_distributed_amount / 10000000).toFixed(2)} Cr`,
        subtitle: `State budget`,
        trend: "12% from last month",
        icon: Wallet,
        color: "text-blue-600",
        bgColor: "bg-blue-50 dark:bg-blue-950/30",
      },
      {
        title: "Average Distribution",
        value: `₹${(kpis.average_distribution_amount / 10000000).toFixed(2)} Cr`,
        subtitle: `${kpis.total_beneficiaries} beneficiaries`,
        trend: "12% from last month",
        icon: TrendingUp,
        color: "text-green-600",
        bgColor: "bg-green-50 dark:bg-green-950/30",
      },
      {
        title: "categories",
        value: kpis.total_categories,
        subtitle: "Unique categories",
        trend: "12% from last month",
        icon: Wallet,
        color: "text-purple-600",
        bgColor: "bg-purple-50 dark:bg-purple-950/30",
      },
      {
        title: "Beneficiaries",
        value: kpis.total_beneficiaries,
        subtitle: "Active records",
        trend: "5.2% from last month",
        icon: Users,
        color: "text-orange-600",
        bgColor: "bg-orange-50 dark:bg-orange-950/30",
      },
    ];

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <Card key={index} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {kpi.title}
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      {kpi.value}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {kpi.subtitle}
                    </p>
                    {kpi.trend && (
                      <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                        ↑ {kpi.trend}
                      </p>
                    )}
                  </div>
                  <div className={`p-2 rounded-full ${kpi.bgColor}`}>
                    <Icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderTabs = () => {
    if (!clientRole) return null;

    const tabs = clientRole.tabs;

    if (tabs.length === 0) return null;

    if (tabs.length === 1) {
      return (
        <div className="mt-6">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {tabs[0]}
            </h2>
            <RoleBadge role={clientRole.role} />
          </div>
        </div>
      );
    }

    return (
      <div className="mt-6">
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 mb-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderHierarchyFilters = () => {
    if (!clientRole) return null;

    const { role, hierarchy_levels } = clientRole;
    const levels = hierarchy_levels || [];

    // Determine which hierarchy filters to show based on role and levels
    const showState = levels.includes("state");
    const showDistrict = levels.includes("pc_district");
    const showAssembly = levels.includes("assembly");
    const showBlock = levels.includes("block");
    const showPanchayat = levels.includes("panchayat_ward");
    const showBooth = levels.includes("booth");

    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 mt-4">
        {showState && (
          <Select
            value={filters.pc_district_id || ""}
            onValueChange={(value) => handleFilterChange("pc_district_id", value ?? "")}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All States" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All States</SelectItem>
              {hierarchyData.pc_districts.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {showDistrict && (
          <Select
            value={filters.pc_district_id || ""}
            onValueChange={(value) => handleFilterChange("pc_district_id", value ?? "")}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Districts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Districts</SelectItem>
              {hierarchyData.pc_districts.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {showAssembly && (
          <Select
            value={filters.assembly_id || ""}
            onValueChange={(value) => handleFilterChange("assembly_id", value ?? "")}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Assemblies" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Assemblies</SelectItem>
              {hierarchyData.assemblies.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {showBlock && (
          <Select
            value={filters.block_id || ""}
            onValueChange={(value) => handleFilterChange("block_id", value ?? "")}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Blocks" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Blocks</SelectItem>
              {hierarchyData.blocks.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {showPanchayat && (
          <Select
            value={filters.panchayat_ward_id || ""}
            onValueChange={(value) => handleFilterChange("panchayat_ward_id", value ?? "")}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Panchayat Wards" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Panchayat Wards</SelectItem>
              {hierarchyData.panchayat_wards.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {showBooth && (
          <Select
            value={filters.booth_id || ""}
            onValueChange={(value) => handleFilterChange("booth_id", value ?? "")}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Booths" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Booths</SelectItem>
              {hierarchyData.polling_booths.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Select
          value={filters.category || ""}
          onValueChange={(value) => handleFilterChange("category", value ?? "")}
        >
          <SelectTrigger className="h-9 text-xs">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Categories</SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.financial_year || ""}
          onValueChange={(value) => handleFilterChange("financial_year", value ?? "")}
        >
          <SelectTrigger className="h-9 text-xs">
            <SelectValue placeholder="Financial Year" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Financial Year</SelectItem>
            {FINANCIAL_YEARS.map((year) => (
              <SelectItem key={year} value={year}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          onClick={handleClearFilters}
          className="h-9 text-xs"
        >
          <X className="h-3.5 w-3.5 mr-1" />
          Clear All
        </Button>
      </div>
    );
  };

  const renderCharts = () => {
    if (loadingDashboard) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
          <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
          <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse md:col-span-2" />
        </div>
      );
    }

    if (!dashboard) return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              Assistance Type Distribution
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboard.pie_chart}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="beneficiaries"
                  >
                    {dashboard.pie_chart.map((entry: { color: any; }, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color || PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Bar Chart */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              Category Wise Amount
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.bar_chart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#8884d8">
                    {dashboard.bar_chart.map((entry: { category: string; }, index: any) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.category ? CHART_COLORS[entry.category as keyof typeof CHART_COLORS] || "#8884d8" : "#8884d8"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Line Chart - Monthly Trend */}
        <Card className="border-0 shadow-sm md:col-span-2">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              Monthly Distribution Trend
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboard.line_chart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="beneficiaries"
                    stroke="#8884d8"
                    name="Beneficiaries"
                  />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#82ca9d"
                    name="Amount (₹)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderBeneficiaryTable = () => {
    if (loadingBeneficiaries) {
      return (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Voter ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Funds</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableSkeleton rows={5} />
          </Table>
        </div>
      );
    }

    if (!beneficiaries || beneficiaries.length === 0) {
      return (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <div className="flex flex-col items-center gap-2">
              <AlertCircle className="h-12 w-12 text-slate-400" />
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">
                No Beneficiaries Found
              </h3>
              <p className="text-sm text-slate-500">
                Try adjusting your filters or create a new beneficiary.
              </p>
            </div>
          </CardContent>
        </Card>
      );
    }

    const totalPages = Math.ceil(totalBeneficiaries / itemsPerPage);

    return (
      <div className="space-y-4">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Voter ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Funds</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {beneficiaries.map((beneficiary, index) => (
                <TableRow
                  key={beneficiary.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <TableCell className="text-sm text-slate-500">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">
                    {beneficiary.voter_id?.slice(0, 8) || "N/A"}
                  </TableCell>
                  <TableCell className="font-medium">
                    {beneficiary.name_english || beneficiary.name_other || "N/A"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {beneficiary.category || "N/A"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    ₹{beneficiary.funds?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell className="text-sm">
                    {beneficiary.district_name || "N/A"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={beneficiary.is_active ? "Sanctioned" : "Pending"} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openViewModal(beneficiary)}
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditModal(beneficiary)}
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setDeletingId(beneficiary.id);
                        setIsDeleteModalOpen(true);
                      }}
                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, totalBeneficiaries)} of{" "}
              {totalBeneficiaries} entries
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="flex items-center px-3 text-sm">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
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
        <span className="ml-3 text-slate-500">Loading...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ===== HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Sveksha Anudan
            </h1>
            {clientRole && <RoleBadge role={clientRole.role} />}
          </div>
          <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
            <span>{clientRole?.client_name || "Client"}</span>
            {clientRole?.constituency && (
              <>
                <span>•</span>
                <span className="text-sm">{clientRole.constituency}</span>
              </>
            )}
            {clientRole?.state && (
              <>
                <span>•</span>
                <span className="text-sm">{clientRole.state}</span>
              </>
            )}
            <span>•</span>
            <span className="text-sm font-medium text-blue-600">
              {activeTab || "All Projects"}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="h-10 bg-red-600 hover:bg-red-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Beneficiary
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsImportModalOpen(true)}
            className="h-10"
          >
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport("excel")}
            className="h-10"
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Excel
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport("csv")}
            className="h-10"
          >
            <FileText className="h-4 w-4 mr-2" />
            CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport("pdf")}
            className="h-10"
          >
            <File className="h-4 w-4 mr-2" />
            PDF
          </Button>
        </div>
      </div>

      {/* ===== KPI CARDS ===== */}
      {renderKpiCards()}

      {/* ===== TABS ===== */}
      {renderTabs()}

      {/* ===== FILTERS ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name, ID, mobile, or purpose..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                fetchBeneficiaries(currentScope, currentPage);
                fetchDashboard(currentScope);
              }}
              className="h-10"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {renderHierarchyFilters()}
        </CardContent>
      </Card>

      {/* ===== CHARTS ===== */}
      {renderCharts()}

      {/* ===== BENEFICIARY TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Beneficiary Records
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing {beneficiaries.length} of {totalBeneficiaries} beneficiaries
              </p>
            </div>
          </div>
          {renderBeneficiaryTable()}
        </CardContent>
      </Card>

      {/* ============================================================
          CREATE MODAL - REMOVED block_id field
          ============================================================ */}

      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Beneficiary</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new beneficiary.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Anudan ID */}
            <div className="space-y-2">
              <Label htmlFor="anudan_id">Anudan ID *</Label>
              <Input
                id="anudan_id"
                placeholder="e.g., ANUDAN001"
                value={formData.anudan_id}
                onChange={(e) => {
                  setFormData({ ...formData, anudan_id: e.target.value });
                  if (formErrors.anudan_id) {
                    setFormErrors({ ...formErrors, anudan_id: "" });
                  }
                }}
                className={formErrors.anudan_id ? "border-red-500" : ""}
              />
              {formErrors.anudan_id && (
                <p className="text-sm text-red-500">{formErrors.anudan_id}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => {
                  setFormData({ ...formData, category: value ?? "" });
                  if (formErrors.category) {
                    setFormErrors({ ...formErrors, category: "" });
                  }
                }}
              >
                <SelectTrigger className={formErrors.category ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.category && (
                <p className="text-sm text-red-500">{formErrors.category}</p>
              )}
            </div>

            {/* Funds */}
            <div className="space-y-2">
              <Label htmlFor="funds">Funds Amount (₹) *</Label>
              <Input
                id="funds"
                type="number"
                placeholder="Enter funds amount"
                value={formData.funds || ""}
                onChange={(e) => {
                  setFormData({ ...formData, funds: parseFloat(e.target.value) || 0 });
                  if (formErrors.funds) {
                    setFormErrors({ ...formErrors, funds: "" });
                  }
                }}
                className={formErrors.funds ? "border-red-500" : ""}
              />
              {formErrors.funds && (
                <p className="text-sm text-red-500">{formErrors.funds}</p>
              )}
            </div>

            {/* Voter ID - Optional */}
            <div className="space-y-2">
              <Label htmlFor="voter_id">Voter ID <span className="text-xs text-slate-400 font-normal">(Optional)</span></Label>
              <Input
                id="voter_id"
                placeholder="Enter voter ID (UUID) - optional"
                value={formData.voter_id || ""}
                onChange={(e) => setFormData({ ...formData, voter_id: e.target.value })}
              />
              <p className="text-xs text-slate-400">Leave empty for new voters</p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter description"
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            {/* Beneficiary Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name_english">Name (English)</Label>
                <Input
                  id="name_english"
                  placeholder="Enter name in English"
                  value={formData.name_english || ""}
                  onChange={(e) => setFormData({ ...formData, name_english: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name_other">Name (Other)</Label>
                <Input
                  id="name_other"
                  placeholder="Enter name in other language"
                  value={formData.name_other || ""}
                  onChange={(e) => setFormData({ ...formData, name_other: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select
                  value={formData.gender || ""}
                  onValueChange={(value) => setFormData({ ...formData, gender: value ?? ""})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="M">Male</SelectItem>
                    <SelectItem value="F">Female</SelectItem>
                    <SelectItem value="O">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="Enter age"
                  value={formData.age || ""}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || undefined })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ac_no">AC Number</Label>
                <Input
                  id="ac_no"
                  placeholder="e.g., 217-Ujjain South"
                  value={formData.ac_no || ""}
                  onChange={(e) => setFormData({ ...formData, ac_no: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ac_name">AC Name</Label>
                <Input
                  id="ac_name"
                  placeholder="Enter AC name"
                  value={formData.ac_name || ""}
                  onChange={(e) => setFormData({ ...formData, ac_name: e.target.value })}
                />
              </div>
            </div>

            {/* Hierarchy Selection - block_id removed */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pc_district_id">District</Label>
                <Select
                  value={formData.pc_district_id || ""}
                  onValueChange={(value) => setFormData({ ...formData, pc_district_id: value ?? "" })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select District" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select District</SelectItem>
                    {hierarchyData.pc_districts.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="assembly_id">Assembly</Label>
                <Select
                  value={formData.assembly_id || ""}
                  onValueChange={(value) => setFormData({ ...formData, assembly_id: value ?? "" })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Assembly" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Assembly</SelectItem>
                    {hierarchyData.assemblies.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="panchayat_ward_id">Panchayat Ward</Label>
                <Select
                  value={formData.panchayat_ward_id || ""}
                  onValueChange={(value) => setFormData({ ...formData, panchayat_ward_id: value ?? "" })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Panchayat Ward" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Panchayat Ward</SelectItem>
                    {hierarchyData.panchayat_wards.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="booth_id">Booth</Label>
                <Select
                  value={formData.booth_id || ""}
                  onValueChange={(value) => setFormData({ ...formData, booth_id: value ?? "" })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Booth" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Booth</SelectItem>
                    {hierarchyData.polling_booths.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateBeneficiary}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          EDIT MODAL - REMOVED block_id field
          ============================================================ */}

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Beneficiary</DialogTitle>
            <DialogDescription>
              Update the beneficiary details below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit_anudan_id">Anudan ID *</Label>
              <Input
                id="edit_anudan_id"
                placeholder="e.g., ANUDAN001"
                value={formData.anudan_id}
                onChange={(e) => {
                  setFormData({ ...formData, anudan_id: e.target.value });
                  if (formErrors.anudan_id) {
                    setFormErrors({ ...formErrors, anudan_id: "" });
                  }
                }}
                className={formErrors.anudan_id ? "border-red-500" : ""}
              />
              {formErrors.anudan_id && (
                <p className="text-sm text-red-500">{formErrors.anudan_id}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => {
                  setFormData({ ...formData, category: value ?? "" });
                  if (formErrors.category) {
                    setFormErrors({ ...formErrors, category: "" });
                  }
                }}
              >
                <SelectTrigger className={formErrors.category ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.category && (
                <p className="text-sm text-red-500">{formErrors.category}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_funds">Funds Amount (₹) *</Label>
              <Input
                id="edit_funds"
                type="number"
                placeholder="Enter funds amount"
                value={formData.funds || ""}
                onChange={(e) => {
                  setFormData({ ...formData, funds: parseFloat(e.target.value) || 0 });
                  if (formErrors.funds) {
                    setFormErrors({ ...formErrors, funds: "" });
                  }
                }}
                className={formErrors.funds ? "border-red-500" : ""}
              />
              {formErrors.funds && (
                <p className="text-sm text-red-500">{formErrors.funds}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_name_english">Name (English)</Label>
                <Input
                  id="edit_name_english"
                  placeholder="Enter name in English"
                  value={formData.name_english || ""}
                  onChange={(e) => setFormData({ ...formData, name_english: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_name_other">Name (Other)</Label>
                <Input
                  id="edit_name_other"
                  placeholder="Enter name in other language"
                  value={formData.name_other || ""}
                  onChange={(e) => setFormData({ ...formData, name_other: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_gender">Gender</Label>
                <Select
                  value={formData.gender || ""}
                  onValueChange={(value) => setFormData({ ...formData, gender: value ?? "" })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="M">Male</SelectItem>
                    <SelectItem value="F">Female</SelectItem>
                    <SelectItem value="O">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_age">Age</Label>
                <Input
                  id="edit_age"
                  type="number"
                  placeholder="Enter age"
                  value={formData.age || ""}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || undefined })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_description">Description</Label>
              <Textarea
                id="edit_description"
                placeholder="Enter description"
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateBeneficiary}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          VIEW MODAL
          ============================================================ */}

      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {selectedBeneficiary?.name_english || selectedBeneficiary?.name_other || "Beneficiary Details"}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                {selectedBeneficiary?.anudan_id}
              </span>
              <StatusBadge status={selectedBeneficiary?.is_active ? "Sanctioned" : "Pending"} />
            </DialogDescription>
          </DialogHeader>
          {selectedBeneficiary && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">
                    Voter ID
                  </p>
                  <p className="font-medium mt-0.5 font-mono text-xs">
                    {selectedBeneficiary.voter_id || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">
                    Category
                  </p>
                  <p className="font-medium mt-0.5">
                    {selectedBeneficiary.category || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">
                    Funds
                  </p>
                  <p className="font-medium font-mono mt-0.5">
                    ₹{selectedBeneficiary.funds?.toLocaleString() || 0}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">
                    Gender
                  </p>
                  <p className="font-medium mt-0.5">
                    {selectedBeneficiary.gender || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">
                    Age
                  </p>
                  <p className="font-medium mt-0.5">
                    {selectedBeneficiary.age || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">
                    AC
                  </p>
                  <p className="font-medium mt-0.5">
                    {selectedBeneficiary.ac_no || "N/A"}
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                  Location
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-500">District:</span>
                    <span className="ml-1 font-medium">
                      {selectedBeneficiary.district_name || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Assembly:</span>
                    <span className="ml-1 font-medium">
                      {selectedBeneficiary.assembly_name || "N/A"}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500">Booth:</span>
                    <span className="ml-1 font-medium">
                      {selectedBeneficiary.booth_name || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {selectedBeneficiary.description && (
                <div className="border-t pt-4">
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">
                    Description
                  </p>
                  <p className="text-sm">{selectedBeneficiary.description}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Close
            </Button>
            {selectedBeneficiary?.id && (
              <Button
                onClick={() => {
                  setIsViewModalOpen(false);
                  openEditModal(selectedBeneficiary);
                }}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          DELETE MODAL
          ============================================================ */}

      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Beneficiary</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this beneficiary? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteBeneficiary}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          IMPORT MODAL
          ============================================================ */}

      <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Import Beneficiaries</DialogTitle>
            <DialogDescription>
              Upload an Excel file (.xlsx, .xls) to import beneficiaries.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 text-slate-400 mx-auto mb-3" />
              <p className="text-sm text-slate-500">
                {importFile ? importFile.name : "Drop your Excel file here or click to browse"}
              </p>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setImportFile(e.target.files[0]);
                    setImportResult(null);
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            {importResult && (
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Import Results</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded">
                    <p className="text-green-600 dark:text-green-400">
                      Success: {importResult.success_rows || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-red-50 dark:bg-red-950/30 rounded">
                    <p className="text-red-600 dark:text-red-400">
                      Failed: {importResult.failed_rows || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded">
                    <p className="text-blue-600 dark:text-blue-400">
                      New Voters: {importResult.new_voters_created || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/30 rounded">
                    <p className="text-purple-600 dark:text-purple-400">
                      Beneficiaries: {importResult.beneficiaries_created || 0}
                    </p>
                  </div>
                </div>
                {importResult.validation_errors?.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm font-medium text-red-600">Errors:</p>
                    <ul className="text-xs text-red-500 list-disc pl-4">
                      {importResult.validation_errors.slice(0, 5).map((err: any, i: number) => (
                        <li key={i}>{err.error || JSON.stringify(err)}</li>
                      ))}
                      {importResult.validation_errors.length > 5 && (
                        <li>... and {importResult.validation_errors.length - 5} more</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsImportModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleImportBeneficiaries}
              disabled={!importFile || isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}