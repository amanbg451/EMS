"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Upload,
  UserPlus,
  Trash2,
  X,
  Building,
  Filter,
  Loader2,
  WifiOff,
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
import { Checkbox } from "@/components/ui/checkbox";
import { clientsAPI, voterAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface Voter {
  id: string;
  voter_id: string;
  ac_no: string;
  booth_no: string;
  booth_name_english: string;
  section_no: string;
  sno: string;
  name_english: string;
  name_other: string;
  relation_type: string;
  relation_name_english: string;
  gender: string;
  house_no_english: string;
  age: number;
  additional_info?: {
    caste?: string;
    mobile?: string;
    voter_status?: string;
    designation?: string;
    vote_status?: string;
  };
  created_at: string;
}

interface Stats {
  total_voters: number;
  by_gender: Record<string, number>;
  by_vote_status: Record<string, number>;
  by_voter_status: Record<string, number>;
  by_booth: Record<string, number>;
}

const TableSkeleton = ({ rows = 5 }: { rows?: number }) => {
  return (
    <TableBody>
      {Array.from({ length: rows }).map((_, index) => (
        <TableRow key={index}>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="h-4 w-4 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.1 }}
              className="h-4 w-6 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
              className="h-4 w-8 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
              className="h-4 w-8 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell className="text-right">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.9 }}
              className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded ml-auto"
            />
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};

const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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

export default function VoterManagement() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [voters, setVoters] = useState<Voter[]>([]);
  const [totalVoters, setTotalVoters] = useState(0);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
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
  const [limit] = useState(50);
  const [selectedVoters, setSelectedVoters] = useState<string[]>([]);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const fetchStats = useCallback(async (clientId: string) => {
    if (!clientId) return;
    try {
      const response = await voterAPI.getStats(clientId);
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  }, []);

  const fetchVoters = useCallback(async (clientId: string, page: number) => {
    if (!clientId) return;
    try {
      setLoading(true);
      setError(null);
      const skip = (page - 1) * limit;
      const params: any = {
        client_id: clientId,
        skip,
        limit,
        sort_by: "created_at",
        sort_order: "desc",
      };

      if (searchTerm) params.search = searchTerm;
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
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching voters:", error);

      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError(
          "🚨 Cannot connect to server. Please check if the backend server is running."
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
        setError("❌ Failed to load voters. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load voters. Please refresh.",
        });
      }

      setVoters([]);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters, limit]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (selectedClientId) {
      fetchStats(selectedClientId);
      fetchVoters(selectedClientId, currentPage);
    }
  }, [selectedClientId, currentPage, searchTerm, filters, fetchStats, fetchVoters]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchVoters(selectedClientId, currentPage);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchVoters, selectedClientId, currentPage]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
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
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const toggleSelectAll = () => {
    if (selectedVoters.length === voters.length) {
      setSelectedVoters([]);
    } else {
      setSelectedVoters(voters.map((v) => v.id));
    }
  };

  const toggleSelectVoter = (id: string) => {
    if (selectedVoters.includes(id)) {
      setSelectedVoters(selectedVoters.filter((v) => v !== id));
    } else {
      setSelectedVoters([...selectedVoters, id]);
    }
  };

  const handleImport = async () => {
    if (!importFile || !selectedClientId) return;
    setIsImporting(true);
    try {
      await voterAPI.importExcel(selectedClientId, importFile);
      toast.success("Import Successful", {
        description: "Voters imported successfully.",
      });
      setIsImportDialogOpen(false);
      setImportFile(null);
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
    } catch (error) {
      console.error("Error importing voters:", error);
      toast.error("Import Failed", {
        description: "Could not import voters. Please check your file.",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleDeleteVoter = async (voterId: string) => {
    if (!selectedClientId) return;
    try {
      await voterAPI.deleteVoter(selectedClientId, voterId);
      toast.success("Voter Removed", {
        description: "Voter has been removed from this client.",
      });
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
    } catch (error) {
      console.error("Error deleting voter:", error);
      toast.error("Delete Failed", {
        description: "Could not remove voter. Please try again.",
      });
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedClientId || selectedVoters.length === 0) return;
    setIsDeleting(true);
    try {
      await voterAPI.bulkDelete(selectedClientId, selectedVoters);
      toast.success("Bulk Delete Successful", {
        description: `${selectedVoters.length} voters removed.`,
      });
      setSelectedVoters([]);
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
      setIsBulkDeleteDialogOpen(false);
    } catch (error) {
      console.error("Error bulk deleting voters:", error);
      toast.error("Bulk Delete Failed", {
        description: "Could not remove voters. Please try again.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const totalPages = Math.ceil(totalVoters / limit);
  const selectedClient = clients.find((c) => c.id === selectedClientId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Voter Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage voters for each client
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-slate-400" />
            <Select
              value={selectedClientId || ""}
              onValueChange={(value: string | null) => {
                if (value) {
                  setSelectedClientId(value);
                  setCurrentPage(1);
                  setSelectedVoters([]);
                }
              }}
            >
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
            onClick={() => setIsImportDialogOpen(true)}
            className="h-10 cursor-pointer"
          >
            <Upload className="h-4 w-4 mr-2" />
            Import Excel
          </Button>
          {selectedVoters.length > 0 && (
            <Button
              variant="destructive"
              onClick={() => setIsBulkDeleteDialogOpen(true)}
              className="h-10 cursor-pointer"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Selected ({selectedVoters.length})
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => fetchVoters(selectedClientId, currentPage)}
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
              onClick={() => fetchVoters(selectedClientId, currentPage)}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {loading && !stats ? (
        <StatsSkeleton />
      ) : stats ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {stats.total_voters}
              </p>
              <p className="text-xs text-slate-500">Total Voters</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">
                {stats.by_gender?.M || 0}
              </p>
              <p className="text-xs text-slate-500">Male</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-pink-600">
                {stats.by_gender?.F || 0}
              </p>
              <p className="text-xs text-slate-500">Female</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">
                {stats.by_vote_status?.Favor || 0}
              </p>
              <p className="text-xs text-slate-500">Favor</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-600">
                {stats.by_vote_status?.["Not Favor"] || 0}
              </p>
              <p className="text-xs text-slate-500">Not Favor</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">
                {stats.by_voter_status?.Voted || 0}
              </p>
              <p className="text-xs text-slate-500">Voted</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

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
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button
                variant="ghost"
                onClick={resetFilters}
                className="h-10 cursor-pointer whitespace-nowrap"
              >
                <X className="h-4 w-4 mr-2" />
                Reset Filters
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2">
              <div>
                <Input
                  placeholder="AC No"
                  value={filters.ac_no}
                  onChange={(e) => handleFilterChange("ac_no", e.target.value)}
                  className="h-9 w-full"
                />
              </div>
              <div>
                <Input
                  placeholder="Booth No"
                  value={filters.booth_no}
                  onChange={(e) => handleFilterChange("booth_no", e.target.value)}
                  className="h-9 w-full"
                />
              </div>
              <div>
                <Select
                  value={filters.gender}
                  onValueChange={(value: string | null) =>
                    handleFilterChange("gender", value ?? "")
                  }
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
              </div>
              <div>
                <Input
                  placeholder="Min Age"
                  type="number"
                  value={filters.age_min}
                  onChange={(e) => handleFilterChange("age_min", e.target.value)}
                  className="h-9 w-full"
                />
              </div>
              <div>
                <Input
                  placeholder="Max Age"
                  type="number"
                  value={filters.age_max}
                  onChange={(e) => handleFilterChange("age_max", e.target.value)}
                  className="h-9 w-full"
                />
              </div>
              <div>
                <Select
                  value={filters.voter_status}
                  onValueChange={(value: string | null) =>
                    handleFilterChange("voter_status", value ?? "")
                  }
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
              </div>
              <div>
                <Select
                  value={filters.vote_status}
                  onValueChange={(value: string | null) =>
                    handleFilterChange("vote_status", value ?? "")
                  }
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
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                <TableHead className="w-10">
                  <Checkbox
                    checked={
                      selectedVoters.length === voters.length &&
                      voters.length > 0
                    }
                    onCheckedChange={toggleSelectAll}
                    className="cursor-pointer"
                  />
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  #
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Voter ID
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Name
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  AC
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Booth
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Gender
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Age
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            {loading ? (
              <TableSkeleton rows={5} />
            ) : voters.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="text-center py-8 text-slate-500"
                  >
                    {error
                      ? "Unable to load data"
                      : "No voters found. Import Excel or assign voters to this client."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {voters.map((voter, index) => (
                    <motion.tr
                      key={voter.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, delay: index * 0.02 }}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <TableCell>
                        <Checkbox
                          checked={selectedVoters.includes(voter.id)}
                          onCheckedChange={() => toggleSelectVoter(voter.id)}
                          className="cursor-pointer"
                        />
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">
                        {(currentPage - 1) * limit + index + 1}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-slate-600 dark:text-slate-300">
                        {voter.voter_id}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white">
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
                              : voter.additional_info?.voter_status ===
                                  "Not Voted"
                                ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                          }
                        >
                          {voter.additional_info?.voter_status || "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteVoter(voter.id)}
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          title="Remove from client"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            )}
          </Table>
        </CardContent>
      </Card>

      {totalPages > 1 && !loading && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * limit + 1} to{" "}
            {Math.min(currentPage * limit, totalVoters)} of {totalVoters}{" "}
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

      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Import Excel</DialogTitle>
            <DialogDescription>
              Upload an Excel file with voter data for{" "}
              {selectedClient?.client_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-8 text-center hover:border-red-500/50 transition-colors">
              <Upload className="h-10 w-10 mx-auto text-slate-400" />
              <p className="mt-2 text-sm text-slate-500">
                {importFile
                  ? importFile.name
                  : "Click to select or drag and drop"}
              </p>
              <Input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className="mt-2 cursor-pointer"
              />
            </div>
            <p className="text-xs text-slate-500">
              Supported formats: .xlsx, .xls
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsImportDialogOpen(false)}
              className="cursor-pointer"
            >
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
                "Import"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isBulkDeleteDialogOpen}
        onOpenChange={setIsBulkDeleteDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Selected Voters</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove {selectedVoters.length} voters
              from this client?
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                ⚠️ This action cannot be undone!
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsBulkDeleteDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleBulkDelete}
              disabled={isDeleting}
              className="cursor-pointer"
            >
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