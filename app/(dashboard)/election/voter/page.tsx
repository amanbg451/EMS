// app/(dashboard)/election/voter/page.tsx - COMPLETE FRONTEND WITH ADDITIONAL INFO IMPORT

"use client";

import { useState, useEffect, useCallback, useMemo, memo, useRef } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Upload,
  Trash2,
  X,
  Building,
  Loader2,
  WifiOff,
  BarChart3,
  PieChart,
  Users,
  Vote,
  UserCheck,
  UserX,
  Download,
  FileSpreadsheet,
  Eye,
  Printer,
  User,
  Phone,
  MapPin,
  Hash,
  Calendar,
  Mail,
  Briefcase,
  UserCircle,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Checkbox } from "@/components/ui/checkbox";
import { clientsAPI, voterAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ============================================================
// 📦 LOCAL DEBOUNCE HOOK
// ============================================================

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

// ============================================================
// TYPES
// ============================================================

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface Voter {
  id: string;
  voter_id: string;
  ac_no: string;
  ac_name?: string;
  booth_no: string;
  booth_name_english: string;
  booth_name_other?: string;
  section_no: string;
  section_name_english?: string;
  section_name_other?: string;
  sno: string;
  name_english: string;
  name_other?: string;
  relation_type: string;
  relation_name_english: string;
  relation_name_other?: string;
  gender: string;
  house_no_english: string;
  house_no_other?: string;
  age: number;
  additional_info?: {
    caste?: string;
    mobile?: string;
    voter_status?: string;
    designation?: string;
    vote_status?: string;
    remarks?: string;
    client_code?: string;
  };
  created_at: string;
  updated_at?: string;
}

interface Stats {
  total_voters: number;
  by_gender: Record<string, number>;
  by_vote_status: Record<string, number>;
  by_voter_status: Record<string, number>;
  by_booth: Record<string, number>;
  by_caste?: Record<string, number>;
  by_ac?: Record<string, number>;
}

// ============================================================
// SKELETON COMPONENTS
// ============================================================

const TableSkeleton = memo(({ rows = 5 }: { rows?: number }) => {
  return (
    <TableBody>
      {Array.from({ length: rows }).map((_, index) => (
        <TableRow key={index}>
          {Array.from({ length: 10 }).map((_, i) => (
            <TableCell key={i}>
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                className="h-4 bg-slate-200 dark:bg-slate-700 rounded"
                style={{ width: i === 2 ? 24 : i === 3 ? 32 : i === 8 ? 16 : 20 }}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  );
});
TableSkeleton.displayName = "TableSkeleton";

const StatsSkeleton = memo(() => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="h-8 w-12 bg-slate-200 dark:bg-slate-700 rounded mx-auto animate-pulse" />
            <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded mx-auto mt-1 animate-pulse" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
});
StatsSkeleton.displayName = "StatsSkeleton";

// ============================================================
// OPTIMIZED ANALYTICS COMPONENTS
// ============================================================

const safeEntries = (value?: Record<string, number>) =>
  Object.entries(value || {})
    .map(([label, count]) => ({
      label: String(label || "Unknown"),
      count: Number(count) || 0,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

const shortLabel = (value: string, max = 18) =>
  value.length > max ? `${value.slice(0, max - 1)}…` : value;

const AnalyticsCard = memo(({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) => (
  <Card className="border-0 shadow-sm overflow-hidden">
    <CardContent className="p-5">
      <div className="flex items-start justify-between gap-3 mb-5">
        <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
        <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
          {icon}
        </div>
      </div>
      {children}
    </CardContent>
  </Card>
));
AnalyticsCard.displayName = "AnalyticsCard";

const DonutChart = memo(({ items, total }: { items: { label: string; count: number }[]; total: number }) => {
  const valid = items.filter((item) => item.count > 0);
  const sum = valid.reduce((acc, item) => acc + item.count, 0);
  const denominator = total > 0 ? total : sum;

  if (!valid.length || denominator === 0) {
    return <div className="h-52 flex items-center justify-center text-sm text-slate-400">No data available</div>;
  }

  const topSegments = valid.slice(0, 8);
  const otherCount = valid.slice(8).reduce((acc, item) => acc + item.count, 0);

  let cursor = 0;
  const segments = topSegments.map((item, index) => {
    const start = (cursor / denominator) * 360;
    cursor += item.count;
    const end = (cursor / denominator) * 360;
    return { ...item, start, end, index };
  });

  if (otherCount > 0) {
    const start = (cursor / denominator) * 360;
    cursor += otherCount;
    const end = (cursor / denominator) * 360;
    segments.push({ label: "Other", count: otherCount, start, end, index: segments.length });
  }

  const gradient = segments
    .map((segment) => {
      const hue = (segment.index * 67 + 12) % 360;
      return `hsl(${hue} 70% 55%) ${segment.start}deg ${segment.end}deg`;
    })
    .join(", ");

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-44 w-44 shrink-0 rounded-full" style={{ background: `conic-gradient(${gradient})` }}>
        <div className="absolute inset-7 rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">{denominator.toLocaleString()}</span>
          <span className="text-xs text-slate-500">Voters</span>
        </div>
      </div>
      <div className="w-full space-y-1.5 max-h-52 overflow-y-auto">
        {segments.map((item) => {
          const hue = (item.index * 67 + 12) % 360;
          const percentage = (item.count / denominator) * 100;
          return (
            <div key={`${item.label}-${item.index}`} className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: `hsl(${hue} 70% 55%)` }} />
              <span className="text-slate-600 dark:text-slate-300 truncate flex-1">{item.label}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{item.count.toLocaleString()}</span>
              <span className="text-xs text-slate-400 w-12 text-right">{percentage.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});
DonutChart.displayName = "DonutChart";

const HorizontalBarChart = memo(({ items, emptyText = "No data available" }: { items: { label: string; count: number }[]; emptyText?: string }) => {
  const sorted = items.slice(0, 10);
  const max = Math.max(...sorted.map((item) => item.count), 1);

  if (!sorted.length) {
    return <div className="h-52 flex items-center justify-center text-sm text-slate-400">{emptyText}</div>;
  }

  return (
    <div className="space-y-2.5 max-h-52 overflow-y-auto">
      {sorted.map((item) => {
        const width = Math.max((item.count / max) * 100, item.count > 0 ? 3 : 0);
        return (
          <div key={item.label}>
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-xs text-slate-600 dark:text-slate-300 truncate" title={item.label}>
                {shortLabel(item.label, 28)}
              </span>
              <span className="text-xs font-semibold text-slate-800 dark:text-white">{item.count.toLocaleString()}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${width}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="h-full rounded-full bg-red-500"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
});
HorizontalBarChart.displayName = "HorizontalBarChart";

const MiniStat = memo(({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) => (
  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
    <div className="flex items-center gap-2 text-slate-500">
      {icon}
      <span className="text-xs">{label}</span>
    </div>
    <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">{value.toLocaleString()}</p>
  </div>
));
MiniStat.displayName = "MiniStat";

// ============================================================
// VOTER DETAIL MODAL COMPONENT
// ============================================================

interface VoterDetailModalProps {
  voter: Voter | null;
  isOpen: boolean;
  onClose: () => void;
  clientName?: string;
}

const VoterDetailModal = memo(({ voter, isOpen, onClose, clientName }: VoterDetailModalProps) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useCallback(() => {
    if (!printRef.current) return;
    
    const printContent = printRef.current.innerHTML;
    
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      toast.error("Please allow popups to print");
      return;
    }
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Voter Details - ${voter?.voter_id || 'Voter'}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; color: #1a1a1a; }
            .header { border-bottom: 2px solid #e5e7eb; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { font-size: 24px; margin: 0; color: #1a1a1a; }
            .header p { margin: 5px 0 0; color: #6b7280; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
            .field { padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
            .field-label { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; }
            .field-value { font-size: 16px; font-weight: 500; margin-top: 2px; }
            .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; }
            .badge-voted { background: #d1fae5; color: #065f46; }
            .badge-not-voted { background: #fee2e2; color: #991b1b; }
            .badge-pending { background: #fef3c7; color: #92400e; }
            .badge-favor { background: #dbeafe; color: #1e40af; }
            .badge-not-favor { background: #fee2e2; color: #991b1b; }
            .badge-neutral { background: #e5e7eb; color: #374151; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          ${printContent}
          <div class="footer">
            Printed on ${new Date().toLocaleString()}
          </div>
          <script>
            window.onload = function() { window.print(); }
          <\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }, [voter]);

  if (!voter) return null;

  const getStatusBadge = (status?: string) => {
    if (!status) return <Badge variant="secondary">Pending</Badge>;
    switch (status.toLowerCase()) {
      case 'voted':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">{status}</Badge>;
      case 'not voted':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">{status}</Badge>;
      default:
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">{status}</Badge>;
    }
  };

  const getVoteStatusBadge = (status?: string) => {
    if (!status) return <Badge variant="secondary">Not Contacted</Badge>;
    switch (status.toLowerCase()) {
      case 'favor':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">{status}</Badge>;
      case 'not favor':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">{status}</Badge>;
      case 'neutral':
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400">{status}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getGenderIcon = (gender?: string) => {
    if (!gender) return <User className="h-5 w-5" />;
    switch (gender.toUpperCase()) {
      case 'M':
        return <User className="h-5 w-5 text-blue-500" />;
      case 'F':
        return <User className="h-5 w-5 text-pink-500" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Voter Details</span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="flex items-center gap-2 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print PDF
              </Button>
            </div>
          </DialogTitle>
          <DialogDescription>
            {clientName && `Client: ${clientName}`}
            {voter.voter_id && ` | Voter ID: ${voter.voter_id}`}
          </DialogDescription>
        </DialogHeader>

        <div ref={printRef} className="space-y-6 py-4">
          {/* Header */}
          <div className="border-b pb-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Voter Details
            </h1>
            <p className="text-sm text-slate-500">
              Voter ID: {voter.voter_id} | Client: {clientName || 'N/A'}
            </p>
          </div>

          {/* Personal Information */}
          <div>
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <UserCircle className="h-4 w-4" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
              <div className="field">
                <div className="field-label text-xs text-slate-500">Full Name (English)</div>
                <div className="field-value text-base font-medium">{voter.name_english || 'N/A'}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Full Name (Other)</div>
                <div className="field-value text-base font-medium">{voter.name_other || 'N/A'}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Gender</div>
                <div className="field-value flex items-center gap-2">
                  {getGenderIcon(voter.gender)}
                  <span>{voter.gender || 'N/A'}</span>
                </div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Age</div>
                <div className="field-value text-base font-medium">{voter.age || 'N/A'}</div>
              </div>
            </div>
          </div>

          {/* Address & Contact */}
          <div>
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Address & Contact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
              <div className="field">
                <div className="field-label text-xs text-slate-500">House No (English)</div>
                <div className="field-value text-base font-medium">{voter.house_no_english || 'N/A'}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">House No (Other)</div>
                <div className="field-value text-base font-medium">{voter.house_no_other || 'N/A'}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Mobile</div>
                <div className="field-value flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>{voter.additional_info?.mobile || 'N/A'}</span>
                </div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Caste</div>
                <div className="field-value text-base font-medium">{voter.additional_info?.caste || 'N/A'}</div>
              </div>
            </div>
          </div>

          {/* Political Information */}
          <div>
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Vote className="h-4 w-4" />
              Political Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
              <div className="field">
                <div className="field-label text-xs text-slate-500">Assembly Constituency</div>
                <div className="field-value text-base font-medium">{voter.ac_no || 'N/A'} {voter.ac_name ? `- ${voter.ac_name}` : ''}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Booth</div>
                <div className="field-value text-base font-medium">{voter.booth_no || 'N/A'} {voter.booth_name_english ? `- ${voter.booth_name_english}` : ''}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Section</div>
                <div className="field-value text-base font-medium">{voter.section_no || 'N/A'}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Serial No</div>
                <div className="field-value text-base font-medium">{voter.sno || 'N/A'}</div>
              </div>
            </div>
          </div>

          {/* Voter Status */}
          <div>
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              Voter Status
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
              <div className="field">
                <div className="field-label text-xs text-slate-500">Voter Status</div>
                <div className="field-value">
                  {getStatusBadge(voter.additional_info?.voter_status)}
                </div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Vote Preference</div>
                <div className="field-value">
                  {getVoteStatusBadge(voter.additional_info?.vote_status)}
                </div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Designation</div>
                <div className="field-value flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-slate-400" />
                  <span>{voter.additional_info?.designation || 'N/A'}</span>
                </div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Remarks</div>
                <div className="field-value text-base">{voter.additional_info?.remarks || 'N/A'}</div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div>
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Hash className="h-4 w-4" />
              Additional Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
              <div className="field">
                <div className="field-label text-xs text-slate-500">Relation Type</div>
                <div className="field-value text-base font-medium">{voter.relation_type || 'N/A'}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Relation Name (English)</div>
                <div className="field-value text-base font-medium">{voter.relation_name_english || 'N/A'}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Relation Name (Other)</div>
                <div className="field-value text-base font-medium">{voter.relation_name_other || 'N/A'}</div>
              </div>
              <div className="field">
                <div className="field-label text-xs text-slate-500">Created At</div>
                <div className="field-value flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>{voter.created_at ? new Date(voter.created_at).toLocaleString() : 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="cursor-pointer">
            Close
          </Button>
          <Button onClick={handlePrint} className="bg-red-600 hover:bg-red-700 cursor-pointer">
            <Printer className="h-4 w-4 mr-2" />
            Print PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
VoterDetailModal.displayName = "VoterDetailModal";

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function VoterManagement() {
  // State
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [voters, setVoters] = useState<Voter[]>([]);
  const [totalVoters, setTotalVoters] = useState(0);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingStats, setLoadingStats] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);

  const [filters, setFilters] = useState({
    ac_no: "",
    booth_no: "",
    gender: "",
    age_min: "",
    age_max: "",
    voter_status: "",
    vote_status: "",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(50);
  const [selectedVoters, setSelectedVoters] = useState<string[]>([]);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFields, setExportFields] = useState<string[]>([
    'voter_id', 'name_english', 'ac_no', 'booth_no', 'gender', 'age', 'voter_status', 'vote_status'
  ]);

  // Voter Detail Modal State
  const [selectedVoter, setSelectedVoter] = useState<Voter | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchClients = useCallback(async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
      if (response.items?.length > 0 && !selectedClientId) {
        setSelectedClientId(response.items[0].id);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Failed to Load Clients");
    }
  }, [selectedClientId]);

  const fetchStats = useCallback(async (clientId: string) => {
    if (!clientId) return;
    setLoadingStats(true);
    try {
      const response = await voterAPI.getStats(clientId);
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchVoters = useCallback(async (clientId: string, page: number) => {
    if (!clientId) return;
    
    try {
      setLoading(true);
      setError(null);
      const skip = (page - 1) * pageSize;
      const params: any = {
        client_id: clientId,
        skip,
        limit: pageSize,
        sort_by: "created_at",
        sort_order: "desc",
      };

      if (debouncedSearch) params.search = debouncedSearch;
      if (filters.ac_no) params.ac_no = filters.ac_no;
      if (filters.booth_no) params.booth_no = filters.booth_no;
      if (filters.gender) params.gender = filters.gender;
      if (filters.age_min) params.age_min = parseInt(filters.age_min);
      if (filters.age_max) params.age_max = parseInt(filters.age_max);
      if (filters.voter_status) params.voter_status = filters.voter_status;
      if (filters.vote_status) params.vote_status = filters.vote_status;

      const response = await voterAPI.search(params);
      setVoters(response.voters || []);
      setTotalVoters(response.total || 0);
    } catch (error: any) {
      console.error("Error fetching voters:", error);
      setError(error.userMessage || "Failed to load voters");
      setVoters([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters, pageSize]);

  // ============================================================
  // EFFECTS
  // ============================================================

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (selectedClientId) {
      fetchStats(selectedClientId);
      fetchVoters(selectedClientId, currentPage);
    }
  }, [selectedClientId, currentPage, fetchStats, fetchVoters]);

  useEffect(() => {
    if (selectedClientId) {
      setCurrentPage(1);
      fetchVoters(selectedClientId, 1);
    }
  }, [debouncedSearch, filters]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleClientChange = useCallback((value: string | null) => {
    if (!value) return;
    setSelectedClientId(value);
    setCurrentPage(1);
    setSelectedVoters([]);
  }, []);

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      ac_no: "",
      booth_no: "",
      gender: "",
      age_min: "",
      age_max: "",
      voter_status: "",
      vote_status: "",
    });
    setSearchTerm("");
  }, []);

  const clearSearch = useCallback(() => {
    setSearchTerm("");
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectedVoters.length === voters.length && voters.length > 0) {
      setSelectedVoters([]);
    } else {
      setSelectedVoters(voters.map((v) => v.id));
    }
  }, [voters, selectedVoters]);

  const toggleSelectVoter = useCallback((id: string) => {
    setSelectedVoters((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  }, []);

  const handleRefresh = useCallback(() => {
    if (selectedClientId) {
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
      toast.info("Refreshing data...");
    }
  }, [selectedClientId, currentPage, fetchVoters, fetchStats]);

  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage);
    if (selectedClientId) {
      fetchVoters(selectedClientId, newPage);
    }
  }, [selectedClientId, fetchVoters]);

  const handleRowClick = useCallback((voter: Voter) => {
    setSelectedVoter(voter);
    setIsDetailModalOpen(true);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setIsDetailModalOpen(false);
    setSelectedVoter(null);
  }, []);

  const handleImport = async () => {
    if (!importFile || !selectedClientId) return;
    setIsImporting(true);
    try {
      await voterAPI.importExcel(selectedClientId, importFile);
      toast.success("Import Successful");
      setIsImportDialogOpen(false);
      setImportFile(null);
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
    } catch (error) {
      console.error("Error importing voters:", error);
      toast.error("Import Failed");
    } finally {
      setIsImporting(false);
    }
  };

  const handleDeleteVoter = async (voterId: string) => {
    if (!selectedClientId) return;
    try {
      await voterAPI.deleteVoter(selectedClientId, voterId);
      toast.success("Voter Removed");
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
    } catch (error) {
      console.error("Error deleting voter:", error);
      toast.error("Delete Failed");
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedClientId || selectedVoters.length === 0) return;
    setIsDeleting(true);
    try {
      await voterAPI.bulkDelete(selectedClientId, selectedVoters);
      toast.success(`Removed ${selectedVoters.length} voters`);
      setSelectedVoters([]);
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
      setIsBulkDeleteDialogOpen(false);
    } catch (error) {
      console.error("Error bulk deleting voters:", error);
      toast.error("Bulk Delete Failed");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExport = async () => {
    if (!selectedClientId) return;
    setIsExporting(true);
    try {
      const blob = await voterAPI.exportVoters(
        selectedClientId,
        exportFields,
        {
          search: debouncedSearch || undefined,
          ac_no: filters.ac_no || undefined,
          booth_no: filters.booth_no || undefined,
          gender: filters.gender || undefined,
          age_min: filters.age_min ? parseInt(filters.age_min) : undefined,
          age_max: filters.age_max ? parseInt(filters.age_max) : undefined,
          voter_status: filters.voter_status || undefined,
          vote_status: filters.vote_status || undefined,
        }
      );
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const client = clients.find(c => c.id === selectedClientId);
      a.download = `voters_${client?.client_code || 'export'}_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("Export Successful");
      setIsExportDialogOpen(false);
    } catch (error) {
      console.error("Error exporting voters:", error);
      toast.error("Export Failed");
    } finally {
      setIsExporting(false);
    }
  };

  const toggleExportField = useCallback((field: string) => {
    setExportFields(prev =>
      prev.includes(field)
        ? prev.filter(f => f !== field)
        : [...prev, field]
    );
  }, []);

  const selectAllExportFields = useCallback(() => {
    const allFields = [
      'voter_id', 'name_english', 'name_other', 'ac_no', 'ac_name',
      'booth_no', 'booth_name_english', 'booth_name_other',
      'section_no', 'section_name_english', 'section_name_other',
      'sno', 'relation_type', 'relation_name_english', 'relation_name_other',
      'gender', 'house_no_english', 'house_no_other', 'age',
      'caste', 'mobile', 'voter_status', 'designation', 'vote_status',
      'remarks', 'client_code',
    ];
    if (exportFields.length === allFields.length) {
      setExportFields(['voter_id', 'name_english', 'ac_no', 'booth_no', 'gender', 'age', 'voter_status', 'vote_status']);
    } else {
      setExportFields(allFields);
    }
  }, [exportFields]);

  // ============================================================
  // COMPUTED VALUES
  // ============================================================

  const totalPages = useMemo(() => Math.ceil(totalVoters / pageSize), [totalVoters, pageSize]);
  const selectedClient = useMemo(() => clients.find((c) => c.id === selectedClientId), [clients, selectedClientId]);

  const statsData = useMemo(() => {
    if (!stats) return null;
    return {
      total: stats.total_voters,
      gender: safeEntries(stats.by_gender),
      voteStatus: safeEntries(stats.by_vote_status),
      voterStatus: safeEntries(stats.by_voter_status),
      booth: safeEntries(stats.by_booth),
      caste: stats.by_caste ? safeEntries(stats.by_caste) : [],
      ac: stats.by_ac ? safeEntries(stats.by_ac) : [],
    };
  }, [stats]);

  const AVAILABLE_EXPORT_FIELDS = [
    { key: 'voter_id', label: 'Voter ID' },
    { key: 'name_english', label: 'Name (English)' },
    { key: 'name_other', label: 'Name (Other)' },
    { key: 'ac_no', label: 'AC No' },
    { key: 'ac_name', label: 'AC Name' },
    { key: 'booth_no', label: 'Booth No' },
    { key: 'booth_name_english', label: 'Booth Name (English)' },
    { key: 'booth_name_other', label: 'Booth Name (Other)' },
    { key: 'section_no', label: 'Section No' },
    { key: 'section_name_english', label: 'Section Name (English)' },
    { key: 'section_name_other', label: 'Section Name (Other)' },
    { key: 'sno', label: 'S.No' },
    { key: 'relation_type', label: 'Relation Type' },
    { key: 'relation_name_english', label: 'Relation Name (English)' },
    { key: 'relation_name_other', label: 'Relation Name (Other)' },
    { key: 'gender', label: 'Gender' },
    { key: 'house_no_english', label: 'House No (English)' },
    { key: 'house_no_other', label: 'House No (Other)' },
    { key: 'age', label: 'Age' },
    { key: 'caste', label: 'Caste' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'voter_status', label: 'Voter Status' },
    { key: 'designation', label: 'Designation' },
    { key: 'vote_status', label: 'Vote Status' },
    { key: 'remarks', label: 'Remarks' },
    { key: 'client_code', label: 'Client Code' },
  ];

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Voter Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {totalVoters > 0 ? `${totalVoters.toLocaleString()} total voters` : "Loading voters..."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-slate-400" />
            <Select value={selectedClientId || ""} onValueChange={handleClientChange}>
              <SelectTrigger className="h-10 min-w-[200px] cursor-pointer">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id} className="cursor-pointer">
                    {client.client_name} ({client.client_code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Button 
            variant="outline" 
            onClick={() => setIsExportDialogOpen(true)} 
            className="h-10 cursor-pointer"
            disabled={totalVoters === 0}
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Export
          </Button>
          
          <Button variant="outline" onClick={() => setIsImportDialogOpen(true)} className="h-10 cursor-pointer">
            <Upload className="h-4 w-4 mr-2" />
            Import Excel
          </Button>
          
          {selectedVoters.length > 0 && (
            <Button variant="destructive" onClick={() => setIsBulkDeleteDialogOpen(true)} className="h-10 cursor-pointer">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Selected ({selectedVoters.length})
            </Button>
          )}
          
          <Button variant="outline" onClick={handleRefresh} className="h-10 cursor-pointer" disabled={loading}>
            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error */}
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
            </div>
            <Button variant="outline" size="sm" onClick={handleRefresh} className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer">
              Retry
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards */}
      {loadingStats && !stats ? (
        <StatsSkeleton />
      ) : stats ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.total_voters.toLocaleString()}</p>
              <p className="text-xs text-slate-500">Total Voters</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{(stats.by_gender?.M || 0).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Male</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-pink-600">{(stats.by_gender?.F || 0).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Female</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">{(stats.by_vote_status?.Favor || 0).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Favor</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-600">{(stats.by_vote_status?.["Not Favor"] || 0).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Not Favor</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">{(stats.by_voter_status?.Voted || 0).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Voted</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Analytics */}
      {stats && !loadingStats && statsData && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Voter Analytics</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AnalyticsCard title="Gender Distribution" icon={<Users className="h-4 w-4" />}>
              <DonutChart items={statsData.gender} total={statsData.total} />
            </AnalyticsCard>
            <AnalyticsCard title="Vote Preference" icon={<Vote className="h-4 w-4" />}>
              <DonutChart items={statsData.voteStatus} total={statsData.total} />
            </AnalyticsCard>
            <AnalyticsCard title="Voting Status" icon={<UserCheck className="h-4 w-4" />}>
              <HorizontalBarChart items={statsData.voterStatus} />
            </AnalyticsCard>
            <AnalyticsCard title="Voters by Booth" icon={<BarChart3 className="h-4 w-4" />}>
              <HorizontalBarChart items={statsData.booth} emptyText="No booth data" />
            </AnalyticsCard>
          </div>

          {(statsData.caste.length > 0 || statsData.ac.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {statsData.caste.length > 0 && (
                <AnalyticsCard title="Caste Distribution" icon={<PieChart className="h-4 w-4" />}>
                  <HorizontalBarChart items={statsData.caste} emptyText="No caste data" />
                </AnalyticsCard>
              )}
              {statsData.ac.length > 0 && (
                <AnalyticsCard title="Assembly Constituency" icon={<BarChart3 className="h-4 w-4" />}>
                  <HorizontalBarChart items={statsData.ac} emptyText="No AC data" />
                </AnalyticsCard>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MiniStat label="Total" value={statsData.total} icon={<Users className="h-4 w-4" />} />
            <MiniStat label="Favor" value={stats.by_vote_status?.Favor || 0} icon={<Vote className="h-4 w-4" />} />
            <MiniStat label="Not Favor" value={stats.by_vote_status?.["Not Favor"] || 0} icon={<UserX className="h-4 w-4" />} />
            <MiniStat label="Voted" value={stats.by_voter_status?.Voted || 0} icon={<UserCheck className="h-4 w-4" />} />
          </div>
        </div>
      )}

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search by name, voter ID, relation..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-9 pr-10 h-10"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button variant="ghost" onClick={resetFilters} className="h-10 cursor-pointer whitespace-nowrap">
                <X className="h-4 w-4 mr-2" />
                Reset Filters
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2">
              <Input
                placeholder="AC No"
                value={filters.ac_no}
                onChange={(e) => handleFilterChange("ac_no", e.target.value)}
                className="h-9 w-full"
              />
              <Input
                placeholder="Booth No"
                value={filters.booth_no}
                onChange={(e) => handleFilterChange("booth_no", e.target.value)}
                className="h-9 w-full"
              />
              <Select
                value={filters.gender}
                onValueChange={(value: string | null) => handleFilterChange("gender", value ?? "")}
              >
                <SelectTrigger className="h-9 w-full cursor-pointer">
                  <SelectValue placeholder="Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" className="cursor-pointer">All</SelectItem>
                  <SelectItem value="M" className="cursor-pointer">Male</SelectItem>
                  <SelectItem value="F" className="cursor-pointer">Female</SelectItem>
                  <SelectItem value="O" className="cursor-pointer">Other</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Min Age"
                type="number"
                value={filters.age_min}
                onChange={(e) => handleFilterChange("age_min", e.target.value)}
                className="h-9 w-full"
              />
              <Input
                placeholder="Max Age"
                type="number"
                value={filters.age_max}
                onChange={(e) => handleFilterChange("age_max", e.target.value)}
                className="h-9 w-full"
              />
              <Select
                value={filters.voter_status}
                onValueChange={(value: string | null) => handleFilterChange("voter_status", value ?? "")}
              >
                <SelectTrigger className="h-9 w-full cursor-pointer">
                  <SelectValue placeholder="Voter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" className="cursor-pointer">All</SelectItem>
                  <SelectItem value="Voted" className="cursor-pointer">Voted</SelectItem>
                  <SelectItem value="Not Voted" className="cursor-pointer">Not Voted</SelectItem>
                  <SelectItem value="Pending" className="cursor-pointer">Pending</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={filters.vote_status}
                onValueChange={(value: string | null) => handleFilterChange("vote_status", value ?? "")}
              >
                <SelectTrigger className="h-9 w-full cursor-pointer">
                  <SelectValue placeholder="Vote Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" className="cursor-pointer">All</SelectItem>
                  <SelectItem value="Favor" className="cursor-pointer">Favor</SelectItem>
                  <SelectItem value="Not Favor" className="cursor-pointer">Not Favor</SelectItem>
                  <SelectItem value="Neutral" className="cursor-pointer">Neutral</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Voter Table - With Clickable Rows */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                <TableHead className="w-10">
                  <Checkbox
                    checked={selectedVoters.length === voters.length && voters.length > 0}
                    onCheckedChange={toggleSelectAll}
                    className="cursor-pointer"
                  />
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">#</TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Voter ID</TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Name</TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">AC</TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Booth</TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Gender</TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Age</TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">Actions</TableHead>
              </TableRow>
            </TableHeader>

            {loading ? (
              <TableSkeleton rows={5} />
            ) : voters.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-slate-500">
                    {error ? "Unable to load data" : "No voters found. Import Excel or assign voters to this client."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence mode="wait">
                  {voters.map((voter, index) => (
                    <motion.tr
                      key={voter.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15, delay: Math.min(index * 0.01, 0.2) }}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                      onClick={() => handleRowClick(voter)}
                    >
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedVoters.includes(voter.id)}
                          onCheckedChange={() => toggleSelectVoter(voter.id)}
                          className="cursor-pointer"
                        />
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">
                        {(currentPage - 1) * pageSize + index + 1}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-slate-600 dark:text-slate-300">
                        {voter.voter_id}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                        {voter.name_english}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {voter.ac_no}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {voter.booth_no}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {voter.gender}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {voter.age}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            voter.additional_info?.voter_status === "Voted"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : voter.additional_info?.voter_status === "Not Voted"
                              ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                          }
                        >
                          {voter.additional_info?.voter_status || "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRowClick(voter);
                            }}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteVoter(voter.id);
                            }}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            title="Remove from client"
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

      {/* Pagination */}
      {totalPages > 1 && !loading && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, totalVoters)} of {totalVoters.toLocaleString()} entries
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-slate-600 dark:text-slate-300 px-2">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Voter Detail Modal */}
      <VoterDetailModal
        voter={selectedVoter}
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
        clientName={selectedClient?.client_name}
      />

      {/* Import Dialog with Format Explanation - UPDATED WITH ADDITIONAL INFO */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Import Excel</DialogTitle>
            <DialogDescription>
              Upload an Excel file with voter data for {selectedClient?.client_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* File Upload Area */}
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-8 text-center hover:border-red-500/50 transition-colors">
              <Upload className="h-10 w-10 mx-auto text-slate-400" />
              <p className="mt-2 text-sm text-slate-500">
                {importFile ? importFile.name : "Click to select or drag and drop"}
              </p>
              <Input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className="mt-2 cursor-pointer"
              />
            </div>
            
            <p className="text-xs text-slate-500">Supported formats: .xlsx, .xls</p>

            {/* Format Explanation */}
            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-red-500" />
                Expected Excel Format
              </h4>
              
              <div className="space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Your Excel file should have the following columns. All columns are optional except <strong className="text-red-600">VoterId</strong>.
                </p>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="text-left py-2 px-3 font-semibold text-slate-700 dark:text-slate-300">Column Name</th>
                        <th className="text-left py-2 px-3 font-semibold text-slate-700 dark:text-slate-300">Description</th>
                        <th className="text-left py-2 px-3 font-semibold text-slate-700 dark:text-slate-300">Required</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {/* Required Column */}
                      <tr className="bg-red-50 dark:bg-red-950/20">
                        <td className="py-2 px-3 font-mono text-xs text-red-600 dark:text-red-400">VoterId</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Unique voter ID from election commission</td>
                        <td className="py-2 px-3">
                          <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Required</Badge>
                        </td>
                      </tr>
                      
                      {/* Voter Master Columns */}
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">AC No & name</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Assembly constituency number and name</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Booth No</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Polling booth number</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Booth Name_English</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Booth name in English</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Booth Name_Other_Langauge</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Booth name in local language</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Section No</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Section number in voter list</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Section Name_English</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Section name in English</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Section Name_Other_Langauge</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Section name in local language</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">SNo</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Serial number in voter list</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Name_English</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Full name in English</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Name_Other_Langauge</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Full name in local language</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Relation Type</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Relation type: H/F/M/S/D (Husband/Father/Mother/Son/Daughter)</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Relation Name_English</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Relation name in English</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Relation Name_Other_Langauge</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Relation name in local language</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Gender</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Gender: M/F/O</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">House No_English</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">House number in English</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">House No_Other_Langauge</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">House number in local language</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">Age</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Age of the voter (numeric)</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">Optional</Badge>
                        </td>
                      </tr>

                      {/* Additional Info Columns - NEW */}
                      <tr className="bg-blue-50 dark:bg-blue-950/20">
                        <td className="py-2 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">Caste</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Caste of the voter</td>
                        <td className="py-2 px-3">
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Optional</Badge>
                        </td>
                      </tr>
                      <tr className="bg-blue-50 dark:bg-blue-950/20">
                        <td className="py-2 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">Mobile</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Mobile number (10 digits)</td>
                        <td className="py-2 px-3">
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Optional</Badge>
                        </td>
                      </tr>
                      <tr className="bg-blue-50 dark:bg-blue-950/20">
                        <td className="py-2 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">Voter Status</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Voted / Not Voted / Pending</td>
                        <td className="py-2 px-3">
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Optional</Badge>
                        </td>
                      </tr>
                      <tr className="bg-blue-50 dark:bg-blue-950/20">
                        <td className="py-2 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">Designation</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Designation/Title of the voter</td>
                        <td className="py-2 px-3">
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Optional</Badge>
                        </td>
                      </tr>
                      <tr className="bg-blue-50 dark:bg-blue-950/20">
                        <td className="py-2 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">Vote Status</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Favor / Not Favor / Neutral / Undecided / Not Contacted</td>
                        <td className="py-2 px-3">
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Optional</Badge>
                        </td>
                      </tr>
                      <tr className="bg-blue-50 dark:bg-blue-950/20">
                        <td className="py-2 px-3 font-mono text-xs text-blue-600 dark:text-blue-400">Remarks</td>
                        <td className="py-2 px-3 text-slate-600 dark:text-slate-300">Additional remarks or notes</td>
                        <td className="py-2 px-3">
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Optional</Badge>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded border border-blue-200 dark:border-blue-800/50">
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    <strong>💡 Tip:</strong> The column names must match exactly as shown above. 
                    All columns except <strong>VoterId</strong> are optional. 
                    If a column is missing from your file, it will be skipped with no errors.
                    Voters with existing <strong>VoterId</strong> will be updated, new ones will be added.
                  </p>
                </div>
                <div className="mt-2 p-3 bg-green-50 dark:bg-green-950/20 rounded border border-green-200 dark:border-green-800/50">
                  <p className="text-xs text-green-700 dark:text-green-300">
                    <strong>✅ Additional Info:</strong> The blue highlighted columns (Caste, Mobile, Voter Status, Designation, Vote Status, Remarks) 
                    will be stored in the <strong>voter_additional_info</strong> table and linked to this client.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsImportDialogOpen(false)} className="cursor-pointer">
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={!importFile || isImporting}
              className="bg-red-600 hover:bg-red-700 cursor-pointer"
            >
              {isImporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Export Voters</DialogTitle>
            <DialogDescription>
              Select fields to include in the export for {selectedClient?.client_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Select Fields</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={selectAllExportFields}
                className="cursor-pointer"
              >
                {exportFields.length === AVAILABLE_EXPORT_FIELDS.length ? "Deselect All" : "Select All"}
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AVAILABLE_EXPORT_FIELDS.map((field) => (
                <div key={field.key} className="flex items-center space-x-2">
                  <Checkbox
                    id={`export-${field.key}`}
                    checked={exportFields.includes(field.key)}
                    onCheckedChange={() => toggleExportField(field.key)}
                    className="cursor-pointer"
                  />
                  <label 
                    htmlFor={`export-${field.key}`} 
                    className="text-sm text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    {field.label}
                  </label>
                </div>
              ))}
            </div>
            <div className="text-xs text-slate-500">
              {exportFields.length} fields selected
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExportDialogOpen(false)} className="cursor-pointer">
              Cancel
            </Button>
            <Button
              onClick={handleExport}
              disabled={isExporting || exportFields.length === 0}
              className="bg-green-600 hover:bg-green-700 cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export Excel
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Dialog */}
      <Dialog open={isBulkDeleteDialogOpen} onOpenChange={setIsBulkDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Selected Voters</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove {selectedVoters.length} voters from this client?
              <br />
              <span className="text-red-500 font-medium mt-2 block">⚠️ This action cannot be undone!</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBulkDeleteDialogOpen(false)} className="cursor-pointer">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleBulkDelete} disabled={isDeleting} className="cursor-pointer">
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                `Delete ${selectedVoters.length} Voters`
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}