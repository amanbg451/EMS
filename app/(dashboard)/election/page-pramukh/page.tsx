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
import { clientsAPI, pagePramukhAPI } from "@/app/services/api";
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

interface PagePramukh {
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
  page_area: string;
  page_number: number;
  total_pages: number;
  responsible_villages: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  booth_name: string;
  client_name: string;
}

const pagePramukhSchema = z.object({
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
  page_area: z.string().min(1, "Page area is required"),
  page_number: z.number().optional(),
  total_pages: z.number().optional(),
  responsible_villages: z.string().optional(),
});

type PagePramukhFormData = z.infer<typeof pagePramukhSchema>;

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
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"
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
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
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

export default function PagePramukhManagement() {
  const [pramukhs, setPramukhs] = useState<PagePramukh[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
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
  const [editingPramukh, setEditingPramukh] = useState<PagePramukh | null>(null);
  const [selectedPramukhId, setSelectedPramukhId] = useState<string | null>(null);
  const [linkVoterId, setLinkVoterId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PagePramukhFormData>({
    resolver: zodResolver(pagePramukhSchema) as any,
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
      page_area: "",
      page_number: 0,
      total_pages: 0,
      responsible_villages: "",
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

  const fetchPramukhs = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      setLoading(true);
      setError(null);
      const response = await pagePramukhAPI.getAll({
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        client_id: selectedClientId || undefined,
        is_active: true,
      });
      setPramukhs(response || []);
      setTotalItems(response?.length || 0);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching page pramukhs:", error);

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
        setError("❌ Failed to load page pramukhs. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load page pramukhs. Please refresh.",
        });
      }

      setPramukhs([]);
    } finally {
      setLoading(false);
    }
  }, [selectedClientId, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (selectedClientId) {
      fetchPramukhs();
    }
  }, [selectedClientId, currentPage, fetchPramukhs]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchPramukhs();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchPramukhs]);

  const onSubmit = async (data: PagePramukhFormData) => {
    setIsSubmitting(true);

    try {
      if (editingPramukh) {
        await pagePramukhAPI.update(editingPramukh.id, data);
        toast.success("Updated Successfully", {
          description: `${data.full_name} has been updated.`,
        });
      } else {
        await pagePramukhAPI.create(data);
        toast.success("Created Successfully", {
          description: `${data.full_name} has been added.`,
        });
      }
      await fetchPramukhs();
      closeDialog();
    } catch (error) {
      console.error("Error saving page pramukh:", error);
      toast.error("Operation Failed", {
        description: "Could not save page pramukh. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedPramukhId) return;

    try {
      await pagePramukhAPI.delete(selectedPramukhId);
      toast.success("Deleted Successfully", {
        description: "Page pramukh has been deleted.",
      });
      await fetchPramukhs();
      setIsDeleteDialogOpen(false);
      setSelectedPramukhId(null);
    } catch (error) {
      console.error("Error deleting page pramukh:", error);
      toast.error("Delete Failed", {
        description: "Could not delete page pramukh. Please try again.",
      });
    }
  };

  const handleLinkVoter = async () => {
    if (!selectedPramukhId || !linkVoterId) return;

    try {
      await pagePramukhAPI.linkVoter(selectedPramukhId, linkVoterId);
      toast.success("Voter Linked", {
        description: "Voter has been linked to page pramukh.",
      });
      setIsLinkVoterDialogOpen(false);
      setLinkVoterId("");
      setSelectedPramukhId(null);
      await fetchPramukhs();
    } catch (error) {
      console.error("Error linking voter:", error);
      toast.error("Link Failed", {
        description: "Could not link voter. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingPramukh(null);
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
      page_area: "",
      page_number: 0,
      total_pages: 0,
      responsible_villages: "",
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (pramukh: PagePramukh) => {
    setEditingPramukh(pramukh);
    reset({
      full_name: pramukh.full_name,
      father_name: pramukh.father_name,
      mother_name: pramukh.mother_name || "",
      gender: pramukh.gender,
      date_of_birth: pramukh.date_of_birth?.split("T")[0] || "",
      age: pramukh.age || 0,
      email: pramukh.email,
      phone: pramukh.phone,
      alternate_phone: pramukh.alternate_phone || "",
      whatsapp_number: pramukh.whatsapp_number || "",
      address: pramukh.address,
      city: pramukh.city || "",
      state: pramukh.state || "",
      pincode: pramukh.pincode || "",
      voter_id: pramukh.voter_id || "",
      profile_image: pramukh.profile_image || "",
      aadhar_number: pramukh.aadhar_number || "",
      pan_number: pramukh.pan_number || "",
      is_active: pramukh.is_active,
      is_verified: pramukh.is_verified || false,
      notes: pramukh.notes || "",
      client_id: pramukh.client_id,
      booth_id: pramukh.booth_id || "",
      page_area: pramukh.page_area || "",
      page_number: pramukh.page_number || 0,
      total_pages: pramukh.total_pages || 0,
      responsible_villages: pramukh.responsible_villages || "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingPramukh(null);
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
      page_area: "",
      page_number: 0,
      total_pages: 0,
      responsible_villages: "",
    });
  };

  const openDeleteDialog = (id: string) => {
    setSelectedPramukhId(id);
    setIsDeleteDialogOpen(true);
  };

  const openLinkVoterDialog = (id: string) => {
    setSelectedPramukhId(id);
    setLinkVoterId("");
    setIsLinkVoterDialogOpen(true);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const filteredPramukhs = pramukhs.filter(
    (p) =>
      p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.page_area.toLowerCase().includes(searchTerm.toLowerCase())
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
            Page Pramukhs
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage page pramukhs for each client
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
            Add Page Pramukh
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
              onClick={() => fetchPramukhs()}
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
                placeholder="Search by name, email or area..."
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
              onClick={() => fetchPramukhs()}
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
                  Page Area
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Page #
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Total Pages
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Responsible Villages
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
            ) : filteredPramukhs.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-slate-500"
                  >
                    {error
                      ? "Unable to load data"
                      : "No page pramukhs found. Click 'Add Page Pramukh' to create one."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {filteredPramukhs.map((pramukh, index) => (
                    <motion.tr
                      key={pramukh.id}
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
                        {pramukh.full_name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{pramukh.page_area}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {pramukh.page_number || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {pramukh.total_pages || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {pramukh.responsible_villages || "-"}
                      </TableCell>
                      <TableCell>
                        {pramukh.is_voter_linked ? (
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
                            pramukh.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          }
                        >
                          {pramukh.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(pramukh)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openLinkVoterDialog(pramukh.id)}
                            className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-950/30 cursor-pointer"
                            title="Link Voter"
                          >
                            <Link className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(pramukh.id)}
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
              {editingPramukh ? "Edit Page Pramukh" : "Add Page Pramukh"}
            </DialogTitle>
            <DialogDescription>
              {editingPramukh
                ? "Update the page pramukh details below."
                : "Fill in the details to create a new page pramukh."}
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

              {/* Page Pramukh Specific Fields */}
              <div className="space-y-2">
                <Label htmlFor="page_area" className="cursor-pointer">
                  Page Area <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="page_area"
                  placeholder="e.g., Zone A, Section 1"
                  className={errors.page_area ? "border-red-500" : ""}
                  {...register("page_area")}
                />
                {errors.page_area && (
                  <p className="text-sm text-red-500">{errors.page_area.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="page_number" className="cursor-pointer">
                    Page Number
                  </Label>
                  <Input
                    id="page_number"
                    type="number"
                    placeholder="e.g., 1"
                    {...register("page_number", { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="total_pages" className="cursor-pointer">
                    Total Pages
                  </Label>
                  <Input
                    id="total_pages"
                    type="number"
                    placeholder="e.g., 10"
                    {...register("total_pages", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="responsible_villages" className="cursor-pointer">
                  Responsible Villages
                </Label>
                <Input
                  id="responsible_villages"
                  placeholder="e.g., Village A, Village B"
                  {...register("responsible_villages")}
                />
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
                    {editingPramukh ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingPramukh ? "Update" : "Create"}</>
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
            <DialogTitle>Delete Page Pramukh</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this page pramukh?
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
              Enter the Voter ID to link to this page pramukh.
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