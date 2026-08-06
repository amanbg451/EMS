"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Link,
  Building,
  Loader2,
  WifiOff,
  X,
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
import { clientsAPI, boothCommitteeAPI, boothPresidentAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface BoothPresident {
  id: string;
  full_name: string;
}

interface BoothCommittee {
  id: string;
  full_name: string;
  father_name: string;
  mother_name: string;
  gender: string;
  date_of_birth: string;
  age: number;
  email: string;
  phone: string;
  alternate_phone: string;
  whatsapp_number: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  voter_id: string;
  is_voter_linked: boolean;
  profile_image: string;
  aadhar_number: string;
  pan_number: string;
  is_active: boolean;
  is_verified: boolean;
  notes: string;
  client_id: string;
  booth_id: string;
  committee_role: string;
  committee_department: string;
  president_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  booth_name: string;
  client_name: string;
}

const boothCommitteeSchema = z.object({
  full_name: z.string().min(1, "Full name is required"),
  father_name: z.string().min(1, "Father name is required"),
  mother_name: z.string().optional(),
  gender: z.string().min(1, "Gender is required"),
  date_of_birth: z.string().optional(),
  age: z.number().optional(),
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  phone: z.string().min(1, "Phone is required"),
  alternate_phone: z.string().optional(),
  whatsapp_number: z.string().optional(),
  address: z.string().min(1, "Address is required"),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  voter_id: z.string().optional(),
  profile_image: z.string().optional(),
  aadhar_number: z.string().optional(),
  pan_number: z.string().optional(),
  is_active: z.boolean().default(true),
  is_verified: z.boolean().default(false),
  notes: z.string().optional(),
  client_id: z.string().min(1, "Please select a client"),
  booth_id: z.string().optional(),
  committee_role: z.string().min(1, "Committee role is required"),
  committee_department: z.string().optional(),
  president_id: z.string().optional(),
});

type BoothCommitteeFormData = z.infer<typeof boothCommitteeSchema>;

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
              className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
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
              className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell className="text-right">
            <div className="flex justify-end gap-1">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: 0.1 * i,
                  }}
                  className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded"
                />
              ))}
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};

export default function BoothCommitteeManagement() {
  const [committees, setCommittees] = useState<BoothCommittee[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [presidents, setPresidents] = useState<BoothPresident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [retryCount, setRetryCount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLinkVoterDialogOpen, setIsLinkVoterDialogOpen] = useState(false);
  const [editingCommittee, setEditingCommittee] = useState<BoothCommittee | null>(null);
  const [selectedCommitteeId, setSelectedCommitteeId] = useState<string | null>(null);
  const [linkVoterId, setLinkVoterId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BoothCommitteeFormData>({
    resolver: zodResolver(boothCommitteeSchema) as any,
    defaultValues: {
      full_name: "",
      father_name: "",
      mother_name: "",
      gender: "",
      date_of_birth: "",
      age: 0,
      email: "",
      phone: "",
      alternate_phone: "",
      whatsapp_number: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      voter_id: "",
      profile_image: "",
      aadhar_number: "",
      pan_number: "",
      is_active: true,
      is_verified: false,
      notes: "",
      client_id: "",
      booth_id: "",
      committee_role: "",
      committee_department: "",
      president_id: "",
    },
  });

  const formData = watch();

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

  const fetchPresidents = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      const response = await boothPresidentAPI.getAll({
        limit: 100,
        client_id: selectedClientId || undefined,
        is_active: true,
      });
      setPresidents(response || []);
    } catch (error) {
      console.error("Error fetching presidents:", error);
    }
  }, [selectedClientId]);

  const fetchCommittees = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      setLoading(true);
      setError(null);
      const response = await boothCommitteeAPI.getAll({
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        client_id: selectedClientId || undefined,
        is_active: true,
      });
      setCommittees(response || []);
      setTotalItems(response?.length || 0);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching booth committees:", error);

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
        setError("❌ Failed to load booth committees. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load booth committees. Please refresh.",
        });
      }

      setCommittees([]);
    } finally {
      setLoading(false);
    }
  }, [selectedClientId, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (selectedClientId) {
      fetchPresidents();
      fetchCommittees();
    }
  }, [selectedClientId, currentPage, fetchPresidents, fetchCommittees]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchCommittees();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchCommittees]);

  const onSubmit = async (data: BoothCommitteeFormData) => {
    setIsSubmitting(true);

    try {
      if (editingCommittee) {
        await boothCommitteeAPI.update(editingCommittee.id, data);
        toast.success("Updated Successfully", {
          description: `${data.full_name} has been updated.`,
        });
      } else {
        await boothCommitteeAPI.create(data);
        toast.success("Created Successfully", {
          description: `${data.full_name} has been added.`,
        });
      }
      await fetchCommittees();
      closeDialog();
    } catch (error) {
      console.error("Error saving booth committee:", error);
      toast.error("Operation Failed", {
        description: "Could not save booth committee. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCommitteeId) return;

    try {
      await boothCommitteeAPI.delete(selectedCommitteeId);
      toast.success("Deleted Successfully", {
        description: "Committee member has been deleted.",
      });
      await fetchCommittees();
      setIsDeleteDialogOpen(false);
      setSelectedCommitteeId(null);
    } catch (error) {
      console.error("Error deleting booth committee:", error);
      toast.error("Delete Failed", {
        description: "Could not delete committee member. Please try again.",
      });
    }
  };

  const handleLinkVoter = async () => {
    if (!selectedCommitteeId || !linkVoterId) return;

    try {
      await boothCommitteeAPI.linkVoter(selectedCommitteeId, linkVoterId);
      toast.success("Voter Linked", {
        description: "Voter has been linked to committee member.",
      });
      setIsLinkVoterDialogOpen(false);
      setLinkVoterId("");
      setSelectedCommitteeId(null);
      await fetchCommittees();
    } catch (error) {
      console.error("Error linking voter:", error);
      toast.error("Link Failed", {
        description: "Could not link voter. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingCommittee(null);
    reset({
      full_name: "",
      father_name: "",
      mother_name: "",
      gender: "",
      date_of_birth: "",
      age: 0,
      email: "",
      phone: "",
      alternate_phone: "",
      whatsapp_number: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      voter_id: "",
      profile_image: "",
      aadhar_number: "",
      pan_number: "",
      is_active: true,
      is_verified: false,
      notes: "",
      client_id: selectedClientId || "",
      booth_id: "",
      committee_role: "",
      committee_department: "",
      president_id: "",
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (committee: BoothCommittee) => {
    setEditingCommittee(committee);
    reset({
      full_name: committee.full_name,
      father_name: committee.father_name,
      mother_name: committee.mother_name || "",
      gender: committee.gender,
      date_of_birth: committee.date_of_birth?.split("T")[0] || "",
      age: committee.age || 0,
      email: committee.email,
      phone: committee.phone,
      alternate_phone: committee.alternate_phone || "",
      whatsapp_number: committee.whatsapp_number || "",
      address: committee.address,
      city: committee.city || "",
      state: committee.state || "",
      pincode: committee.pincode || "",
      voter_id: committee.voter_id || "",
      profile_image: committee.profile_image || "",
      aadhar_number: committee.aadhar_number || "",
      pan_number: committee.pan_number || "",
      is_active: committee.is_active,
      is_verified: committee.is_verified || false,
      notes: committee.notes || "",
      client_id: committee.client_id,
      booth_id: committee.booth_id || "",
      committee_role: committee.committee_role || "",
      committee_department: committee.committee_department || "",
      president_id: committee.president_id || "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingCommittee(null);
    reset({
      full_name: "",
      father_name: "",
      mother_name: "",
      gender: "",
      date_of_birth: "",
      age: 0,
      email: "",
      phone: "",
      alternate_phone: "",
      whatsapp_number: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      voter_id: "",
      profile_image: "",
      aadhar_number: "",
      pan_number: "",
      is_active: true,
      is_verified: false,
      notes: "",
      client_id: "",
      booth_id: "",
      committee_role: "",
      committee_department: "",
      president_id: "",
    });
  };

  const openDeleteDialog = (id: string) => {
    setSelectedCommitteeId(id);
    setIsDeleteDialogOpen(true);
  };

  const openLinkVoterDialog = (id: string) => {
    setSelectedCommitteeId(id);
    setLinkVoterId("");
    setIsLinkVoterDialogOpen(true);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const filteredCommittees = committees.filter(
    (c) =>
      c.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const selectedClient = clients.find((c) => c.id === selectedClientId);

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
            Booth Committee
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage booth committee members for each client
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-slate-400" />
            <Select
              value={selectedClientId || ""}
              onValueChange={(value: string | null) => {
                if (value) {
                  setSelectedClientId(value);
                  setCurrentPage(1);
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
            onClick={openCreateDialog}
            className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add Committee Member
          </Button>
        </div>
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
              onClick={() => fetchCommittees()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== SEARCH BAR WITH REFRESH ===== */}
      {/* <Card className="border-0 shadow-sm"> */}
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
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
              variant="outline"
              onClick={() => fetchCommittees()}
              className="h-10 cursor-pointer"
              disabled={loading}
            >
              <RefreshCw
                className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
              />
              Refresh
            </Button>
          </div>
        </CardContent>
      {/* </Card> */}

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                <TableHead className="w-12 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  S.No.
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Name
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Role
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Department
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Gender
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Email
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Voter Linked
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
            ) : filteredCommittees.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-slate-500"
                  >
                    {error
                      ? "Unable to load data"
                      : "No committee members found. Click 'Add Committee Member' to create one."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {filteredCommittees.map((committee, index) => (
                    <motion.tr
                      key={committee.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <TableCell className="text-sm text-slate-500">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white">
                        {committee.full_name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{committee.committee_role}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {committee.committee_department || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {committee.gender}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {committee.email}
                      </TableCell>
                      <TableCell>
                        {committee.is_voter_linked ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            Linked
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-slate-400">
                            Not Linked
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            committee.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          }
                        >
                          {committee.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(committee)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openLinkVoterDialog(committee.id)}
                            className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-950/30 cursor-pointer"
                            title="Link Voter"
                          >
                            <Link className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(committee.id)}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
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

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && !loading && (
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

      {/* ===== ADD/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingCommittee ? "Edit Committee Member" : "Add Committee Member"}
            </DialogTitle>
            <DialogDescription>
              {editingCommittee
                ? "Update the committee member details below."
                : "Fill in the details to create a new committee member."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              {/* Client - Disabled */}
              <div className="space-y-2">
                <Label className="cursor-pointer">Client</Label>
                <Input
                  value={selectedClient?.client_name || "Select a client first"}
                  disabled
                  className="bg-slate-50 dark:bg-slate-800 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-2">
                  <Label htmlFor="full_name" className="cursor-pointer">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="full_name"
                    placeholder="e.g., John Doe"
                    className={errors.full_name ? "border-red-500" : ""}
                    {...register("full_name")}
                  />
                  {errors.full_name && (
                    <p className="text-sm text-red-500">{errors.full_name.message}</p>
                  )}
                </div>

                {/* Gender */}
                <div className="space-y-2">
                  <Label htmlFor="gender" className="cursor-pointer">
                    Gender <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value: string | null) =>
                      setValue("gender", value ?? "")
                    }
                  >
                    <SelectTrigger className={errors.gender ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male" className="cursor-pointer">Male</SelectItem>
                      <SelectItem value="Female" className="cursor-pointer">Female</SelectItem>
                      <SelectItem value="Other" className="cursor-pointer">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.gender && (
                    <p className="text-sm text-red-500">{errors.gender.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Father Name */}
                <div className="space-y-2">
                  <Label htmlFor="father_name" className="cursor-pointer">
                    Father Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="father_name"
                    placeholder="e.g., Ram Kumar"
                    className={errors.father_name ? "border-red-500" : ""}
                    {...register("father_name")}
                  />
                  {errors.father_name && (
                    <p className="text-sm text-red-500">{errors.father_name.message}</p>
                  )}
                </div>

                {/* Mother Name */}
                <div className="space-y-2">
                  <Label htmlFor="mother_name" className="cursor-pointer">
                    Mother Name
                  </Label>
                  <Input
                    id="mother_name"
                    placeholder="e.g., Sita Devi"
                    {...register("mother_name")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Date of Birth */}
                <div className="space-y-2">
                  <Label htmlFor="date_of_birth" className="cursor-pointer">
                    Date of Birth
                  </Label>
                  <Input
                    id="date_of_birth"
                    type="date"
                    {...register("date_of_birth")}
                  />
                </div>

                {/* Age */}
                <div className="space-y-2">
                  <Label htmlFor="age" className="cursor-pointer">
                    Age
                  </Label>
                  <Input
                    id="age"
                    type="number"
                    placeholder="e.g., 45"
                    {...register("age", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="cursor-pointer">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    className={errors.email ? "border-red-500" : ""}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500">{errors.email.message}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="cursor-pointer">
                    Phone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    placeholder="e.g., 9876543210"
                    className={errors.phone ? "border-red-500" : ""}
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <p className="text-sm text-red-500">{errors.phone.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Alternate Phone */}
                <div className="space-y-2">
                  <Label htmlFor="alternate_phone" className="cursor-pointer">
                    Alternate Phone
                  </Label>
                  <Input
                    id="alternate_phone"
                    placeholder="e.g., 9876543211"
                    {...register("alternate_phone")}
                  />
                </div>

                {/* WhatsApp Number */}
                <div className="space-y-2">
                  <Label htmlFor="whatsapp_number" className="cursor-pointer">
                    WhatsApp Number
                  </Label>
                  <Input
                    id="whatsapp_number"
                    placeholder="e.g., 9876543212"
                    {...register("whatsapp_number")}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label htmlFor="address" className="cursor-pointer">
                  Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="address"
                  placeholder="e.g., 123, Main Road"
                  className={errors.address ? "border-red-500" : ""}
                  {...register("address")}
                />
                {errors.address && (
                  <p className="text-sm text-red-500">{errors.address.message}</p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city" className="cursor-pointer">
                    City
                  </Label>
                  <Input
                    id="city"
                    placeholder="e.g., Lucknow"
                    {...register("city")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state" className="cursor-pointer">
                    State
                  </Label>
                  <Input
                    id="state"
                    placeholder="e.g., Uttar Pradesh"
                    {...register("state")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pincode" className="cursor-pointer">
                    Pincode
                  </Label>
                  <Input
                    id="pincode"
                    placeholder="e.g., 226001"
                    {...register("pincode")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Committee Role */}
                <div className="space-y-2">
                  <Label htmlFor="committee_role" className="cursor-pointer">
                    Committee Role <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="committee_role"
                    placeholder="e.g., Secretary, Treasurer"
                    className={errors.committee_role ? "border-red-500" : ""}
                    {...register("committee_role")}
                  />
                  {errors.committee_role && (
                    <p className="text-sm text-red-500">{errors.committee_role.message}</p>
                  )}
                </div>

                {/* Committee Department */}
                <div className="space-y-2">
                  <Label htmlFor="committee_department" className="cursor-pointer">
                    Department
                  </Label>
                  <Input
                    id="committee_department"
                    placeholder="e.g., Finance, Logistics"
                    {...register("committee_department")}
                  />
                </div>
              </div>

              {/* President ID - Optional */}
              <div className="space-y-2">
                <Label htmlFor="president_id" className="cursor-pointer">
                  Linked President
                </Label>
                <Select
                  value={formData.president_id || ""}
                  onValueChange={(value: string | null) =>
                    setValue("president_id", value ?? "")
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a president (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="" className="cursor-pointer">None</SelectItem>
                    {presidents.map((p) => (
                      <SelectItem key={p.id} value={p.id} className="cursor-pointer">
                        {p.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Aadhar Number */}
                <div className="space-y-2">
                  <Label htmlFor="aadhar_number" className="cursor-pointer">
                    Aadhar Number
                  </Label>
                  <Input
                    id="aadhar_number"
                    placeholder="e.g., 1234-5678-9012"
                    {...register("aadhar_number")}
                  />
                </div>

                {/* PAN Number */}
                <div className="space-y-2">
                  <Label htmlFor="pan_number" className="cursor-pointer">
                    PAN Number
                  </Label>
                  <Input
                    id="pan_number"
                    placeholder="e.g., ABCDE1234F"
                    {...register("pan_number")}
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="cursor-pointer">
                  Notes
                </Label>
                <Input
                  id="notes"
                  placeholder="Additional notes..."
                  {...register("notes")}
                />
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) =>
                      setValue("is_active", checked as boolean)
                    }
                  />
                  <Label htmlFor="is_active" className="cursor-pointer">
                    Active
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_verified"
                    checked={formData.is_verified}
                    onCheckedChange={(checked) =>
                      setValue("is_verified", checked as boolean)
                    }
                  />
                  <Label htmlFor="is_verified" className="cursor-pointer">
                    Verified
                  </Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeDialog}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-red-600 hover:bg-red-700 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {editingCommittee ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingCommittee ? "Update" : "Create"}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Committee Member</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this committee member?
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This action can be undone (soft delete).
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="cursor-pointer"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== LINK VOTER DIALOG ===== */}
      <Dialog open={isLinkVoterDialogOpen} onOpenChange={setIsLinkVoterDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Link Voter</DialogTitle>
            <DialogDescription>
              Enter the Voter ID to link to this committee member.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="voter_id" className="cursor-pointer">
                Voter ID <span className="text-red-500">*</span>
              </Label>
              <Input
                id="voter_id"
                placeholder="e.g., YHG0866970"
                value={linkVoterId}
                onChange={(e) => setLinkVoterId(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsLinkVoterDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLinkVoter}
              disabled={!linkVoterId}
              className="bg-purple-600 hover:bg-purple-700 cursor-pointer"
            >
              <Link className="h-4 w-4 mr-2" />
              Link Voter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}