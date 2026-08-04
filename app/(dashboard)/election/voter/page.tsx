"use client";

import { useState, useEffect } from "react";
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

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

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

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function VoterManagement() {
  // ========== STATE ==========
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [voters, setVoters] = useState<Voter[]>([]);
  const [totalVoters, setTotalVoters] = useState(0);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  // Search/Filters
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

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(50);

  // Selection
  const [selectedVoters, setSelectedVoters] = useState<string[]>([]);

  // Dialog states
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);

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

  const fetchStats = async (clientId: string) => {
    if (!clientId) return;
    try {
      const response = await voterAPI.getStats(clientId);
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchVoters = async (clientId: string, page: number) => {
    if (!clientId) return;
    try {
      setLoading(true);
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
    } catch (error) {
      console.error("Error fetching voters:", error);
      setVoters([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchStats(selectedClientId);
      fetchVoters(selectedClientId, currentPage);
    }
  }, [selectedClientId, currentPage, searchTerm, filters]);

  // ========== FILTER HANDLERS ==========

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

  // ========== SELECTION HANDLERS ==========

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

  // ========== IMPORT EXCEL ==========

  const handleImport = async () => {
    if (!importFile || !selectedClientId) return;
    try {
      await voterAPI.importExcel(selectedClientId, importFile);
      setIsImportDialogOpen(false);
      setImportFile(null);
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
    } catch (error) {
      console.error("Error importing voters:", error);
    }
  };

  // ========== DELETE VOTER ==========

  const handleDeleteVoter = async (voterId: string) => {
    if (!selectedClientId) return;
    try {
      await voterAPI.deleteVoter(selectedClientId, voterId);
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
    } catch (error) {
      console.error("Error deleting voter:", error);
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedClientId || selectedVoters.length === 0) return;
    try {
      await voterAPI.bulkDelete(selectedClientId, selectedVoters);
      setSelectedVoters([]);
      fetchVoters(selectedClientId, currentPage);
      fetchStats(selectedClientId);
      setIsBulkDeleteDialogOpen(false);
    } catch (error) {
      console.error("Error bulk deleting voters:", error);
    }
  };

  // ========== PAGINATION ==========

  const totalPages = Math.ceil(totalVoters / limit);
  const selectedClient = clients.find((c) => c.id === selectedClientId);

  // ========== RENDER ==========

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Voter Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage voters for each client
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setIsImportDialogOpen(true)}
            className="h-10"
          >
            <Upload className="h-4 w-4 mr-2" />
            Import Excel
          </Button>
          {selectedVoters.length > 0 && (
            <Button
              variant="destructive"
              onClick={() => setIsBulkDeleteDialogOpen(true)}
              className="h-10"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Selected ({selectedVoters.length})
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => fetchVoters(selectedClientId, currentPage)}
            className="h-10"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* ===== CLIENT SELECTOR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="client" className="text-sm font-medium">
                Select Client
              </Label>
              {/* FIXED: onValueChange handles string | null */}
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
                <SelectTrigger className="h-10 mt-1">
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
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== STATS CARDS ===== */}
      {stats && (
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
      )}

      {/* ===== SEARCH & FILTERS ===== */}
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
                  className="pl-9 h-10"
                />
              </div>
              <Button variant="ghost" onClick={resetFilters} className="h-10">
                <X className="h-4 w-4 mr-2" />
                Reset Filters
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              <Input
                placeholder="AC No"
                value={filters.ac_no}
                onChange={(e) => handleFilterChange("ac_no", e.target.value)}
                className="h-9"
              />
              <Input
                placeholder="Booth No"
                value={filters.booth_no}
                onChange={(e) => handleFilterChange("booth_no", e.target.value)}
                className="h-9"
              />
              <Select
                value={filters.gender}
                onValueChange={(value) =>
                  handleFilterChange("gender", value ?? "")
                }
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="M">Male</SelectItem>
                  <SelectItem value="F">Female</SelectItem>
                  <SelectItem value="O">Other</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Min Age"
                type="number"
                value={filters.age_min}
                onChange={(e) => handleFilterChange("age_min", e.target.value)}
                className="h-9"
              />
              <Input
                placeholder="Max Age"
                type="number"
                value={filters.age_max}
                onChange={(e) => handleFilterChange("age_max", e.target.value)}
                className="h-9"
              />
              <Select
                value={filters.voter_status}
                onValueChange={(value) =>
                  handleFilterChange("voter_status", value ?? "")
                }
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Voter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="Voted">Voted</SelectItem>
                  <SelectItem value="Not Voted">Not Voted</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={filters.vote_status}
                onValueChange={(value) =>
                  handleFilterChange("vote_status", value ?? "")
                }
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Vote Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="Favor">Favor</SelectItem>
                  <SelectItem value="Not Favor">Not Favor</SelectItem>
                  <SelectItem value="Neutral">Neutral</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={
                      selectedVoters.length === voters.length &&
                      voters.length > 0
                    }
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>#</TableHead>
                <TableHead>Voter ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>AC</TableHead>
                <TableHead>Booth</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="text-center py-8 text-slate-500"
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : voters.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="text-center py-8 text-slate-500"
                  >
                    No voters found. Import Excel or assign voters to this
                    client.
                  </TableCell>
                </TableRow>
              ) : (
                voters.map((voter, index) => (
                  <TableRow key={voter.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedVoters.includes(voter.id)}
                        onCheckedChange={() => toggleSelectVoter(voter.id)}
                      />
                    </TableCell>
                    <TableCell>
                      {(currentPage - 1) * limit + index + 1}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {voter.voter_id}
                    </TableCell>
                    <TableCell className="font-medium">
                      {voter.name_english}
                    </TableCell>
                    <TableCell className="text-sm">{voter.ac_no}</TableCell>
                    <TableCell className="text-sm">{voter.booth_no}</TableCell>
                    <TableCell>{voter.gender}</TableCell>
                    <TableCell>{voter.age}</TableCell>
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
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Remove from client"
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

      {/* ===== IMPORT EXCEL DIALOG ===== */}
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
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center">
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
            >
              Cancel
            </Button>
            <Button onClick={handleImport} disabled={!importFile}>
              Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== BULK DELETE DIALOG ===== */}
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
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleBulkDelete}>
              Delete {selectedVoters.length} Voters
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
