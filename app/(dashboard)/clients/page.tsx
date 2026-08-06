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
  RotateCcw,
  Loader2,
  WifiOff,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clientsAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Client {
  id: string;
  client_code: string;
  client_name: string;
  party: string;
  email: string;
  phone: string;
  is_mp: boolean;
  is_mla: boolean;
  is_minister: boolean;
  is_party_president: boolean;
  constituency: string;
  office_address: string;
  state: string;
  district: string;
  city: string;
  pincode: string;
  office_logo: string;
  office_banner: string;
  description: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

const clientSchema = z.object({
  client_code: z.string().min(1, "Client code is required"),
  client_name: z.string().min(1, "Client name is required"),
  party: z.string().optional(),
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  phone: z.string().optional(),
  is_mp: z.boolean().default(false),
  is_mla: z.boolean().default(false),
  is_minister: z.boolean().default(false),
  is_party_president: z.boolean().default(false),
  constituency: z.string().optional(),
  office_address: z.string().optional(),
  state: z.string().optional(),
  district: z.string().optional(),
  city: z.string().optional(),
  pincode: z.string().optional(),
  office_logo: z.string().optional(),
  office_banner: z.string().optional(),
  description: z.string().optional(),
});

type ClientFormData = z.infer<typeof clientSchema>;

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
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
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
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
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
            <div className="flex justify-end gap-1">
              {[1, 2].map((i) => (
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

export default function ClientsManagement() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema) as any,
    defaultValues: {
      client_code: "",
      client_name: "",
      party: "",
      email: "",
      phone: "",
      is_mp: false,
      is_mla: false,
      is_minister: false,
      is_party_president: false,
      constituency: "",
      office_address: "",
      state: "",
      district: "",
      city: "",
      pincode: "",
      office_logo: "",
      office_banner: "",
      description: "",
    },
  });

  const formData = watch();

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await clientsAPI.getAll(
        (currentPage - 1) * itemsPerPage,
        itemsPerPage,
      );
      setClients(response.items || []);
      setTotalItems(response.total || 0);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching clients:", error);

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
        setError("❌ Failed to load clients. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load clients. Please refresh.",
        });
      }

      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchClients();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchClients]);

  const onSubmit = async (data: ClientFormData) => {
    setIsSubmitting(true);

    try {
      if (editingClient) {
        await clientsAPI.update(editingClient.id, data);
        toast.success("Updated Successfully", {
          description: `${data.client_name} has been updated.`,
        });
      } else {
        await clientsAPI.create(data);
        toast.success("Created Successfully", {
          description: `${data.client_name} has been added as client.`,
        });
      }
      await fetchClients();
      closeDialog();
    } catch (error) {
      console.error("Error saving client:", error);
      toast.error("Operation Failed", {
        description: "Could not save client. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedClientId) return;

    try {
      await clientsAPI.delete(selectedClientId);
      toast.success("Deleted Successfully", {
        description: "Client has been deleted. Can be restored later.",
      });
      await fetchClients();
      setIsDeleteDialogOpen(false);
      setSelectedClientId(null);
    } catch (error) {
      console.error("Error deleting client:", error);
      toast.error("Delete Failed", {
        description: "Could not delete client. Please try again.",
      });
    }
  };

  const handleRestore = async () => {
    if (!selectedClientId) return;

    try {
      await clientsAPI.restore(selectedClientId);
      toast.success("Restored Successfully", {
        description: "Client has been restored and is now active.",
      });
      await fetchClients();
      setIsRestoreDialogOpen(false);
      setSelectedClientId(null);
    } catch (error) {
      console.error("Error restoring client:", error);
      toast.error("Restore Failed", {
        description: "Could not restore client. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingClient(null);
    reset({
      client_code: "",
      client_name: "",
      party: "",
      email: "",
      phone: "",
      is_mp: false,
      is_mla: false,
      is_minister: false,
      is_party_president: false,
      constituency: "",
      office_address: "",
      state: "",
      district: "",
      city: "",
      pincode: "",
      office_logo: "",
      office_banner: "",
      description: "",
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (client: Client) => {
    setEditingClient(client);
    reset({
      client_code: client.client_code,
      client_name: client.client_name,
      party: client.party || "",
      email: client.email,
      phone: client.phone || "",
      is_mp: client.is_mp || false,
      is_mla: client.is_mla || false,
      is_minister: client.is_minister || false,
      is_party_president: client.is_party_president || false,
      constituency: client.constituency || "",
      office_address: client.office_address || "",
      state: client.state || "",
      district: client.district || "",
      city: client.city || "",
      pincode: client.pincode || "",
      office_logo: client.office_logo || "",
      office_banner: client.office_banner || "",
      description: client.description || "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingClient(null);
    reset({
      client_code: "",
      client_name: "",
      party: "",
      email: "",
      phone: "",
      is_mp: false,
      is_mla: false,
      is_minister: false,
      is_party_president: false,
      constituency: "",
      office_address: "",
      state: "",
      district: "",
      city: "",
      pincode: "",
      office_logo: "",
      office_banner: "",
      description: "",
    });
  };

  const openDeleteDialog = (id: string) => {
    setSelectedClientId(id);
    setIsDeleteDialogOpen(true);
  };

  const openRestoreDialog = (id: string) => {
    setSelectedClientId(id);
    setIsRestoreDialogOpen(true);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const filteredClients = clients.filter(
    (client) =>
      client.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.client_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalPages = Math.ceil(totalItems / itemsPerPage);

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
            Clients
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage all clients in the system
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Client
        </Button>
      </div>

      {/* ===== SEARCH BAR ===== */}
      {/* <Card className="border-0 shadow-sm"> */}
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name, code or email..."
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
            onClick={() => fetchClients()}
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
              onClick={() => fetchClients()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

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
                  Client Code
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Client Name
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Party
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Email
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Type
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            {loading ? (
              <TableSkeleton rows={5} />
            ) : filteredClients.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-slate-500"
                  >
                    {error
                      ? "Unable to load data"
                      : "No clients found. Click 'Add Client' to create one."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {filteredClients.map((client, index) => (
                    <motion.tr
                      key={client.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <TableCell className="text-sm text-slate-500">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-slate-600 dark:text-slate-300">
                        {client.client_code}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white">
                        {client.client_name}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {client.party || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {client.email}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            client.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          }`}
                        >
                          {client.is_active ? "Active" : "Inactive"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {client.is_mp && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                              MP
                            </span>
                          )}
                          {client.is_mla && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                              MLA
                            </span>
                          )}
                          {client.is_minister && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                              Minister
                            </span>
                          )}
                          {client.is_party_president && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400">
                              President
                            </span>
                          )}
                          {!client.is_mp &&
                            !client.is_mla &&
                            !client.is_minister &&
                            !client.is_party_president && (
                              <span className="text-xs text-slate-400">-</span>
                            )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Edit */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(client)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          {/* Delete Dropdown */}
                          <DropdownMenu>
                            <DropdownMenuTrigger className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 hover:text-red-700 focus:outline-none cursor-pointer">
                              <Trash2 className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="cursor-pointer text-red-600 focus:text-red-600"
                                onClick={() => openDeleteDialog(client.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer text-green-600 focus:text-green-600"
                                onClick={() => openRestoreDialog(client.id)}
                              >
                                <RotateCcw className="mr-2 h-4 w-4" />
                                Restore
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
            {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}{" "}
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

      {/* ===== ADD/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingClient ? "Edit Client" : "Add Client"}
            </DialogTitle>
            <DialogDescription>
              {editingClient
                ? "Update the client details below."
                : "Fill in the details to create a new client."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              {/* Client Code */}
              <div className="space-y-2">
                <Label htmlFor="client_code" className="cursor-pointer">
                  Client Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="client_code"
                  placeholder="e.g., CLIENT001"
                  className={errors.client_code ? "border-red-500" : ""}
                  {...register("client_code")}
                />
                {errors.client_code && (
                  <p className="text-sm text-red-500">
                    {errors.client_code.message}
                  </p>
                )}
              </div>

              {/* Client Name */}
              <div className="space-y-2">
                <Label htmlFor="client_name" className="cursor-pointer">
                  Client Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="client_name"
                  placeholder="e.g., Leadtech"
                  className={errors.client_name ? "border-red-500" : ""}
                  {...register("client_name")}
                />
                {errors.client_name && (
                  <p className="text-sm text-red-500">
                    {errors.client_name.message}
                  </p>
                )}
              </div>

              {/* Party */}
              <div className="space-y-2">
                <Label htmlFor="party" className="cursor-pointer">
                  Party
                </Label>
                <Input
                  id="party"
                  placeholder="e.g., Janta Party"
                  {...register("party")}
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="cursor-pointer">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="client@example.com"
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
                  Phone
                </Label>
                <Input
                  id="phone"
                  placeholder="e.g., 9876543210"
                  {...register("phone")}
                />
              </div>

              {/* Address Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="constituency" className="cursor-pointer">
                    Constituency
                  </Label>
                  <Input
                    id="constituency"
                    placeholder="e.g., Lucknow Central"
                    {...register("constituency")}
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
                  <Label htmlFor="district" className="cursor-pointer">
                    District
                  </Label>
                  <Input
                    id="district"
                    placeholder="e.g., Lucknow"
                    {...register("district")}
                  />
                </div>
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
              </div>

              {/* Pincode */}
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

              {/* Office Address */}
              <div className="space-y-2">
                <Label htmlFor="office_address" className="cursor-pointer">
                  Office Address
                </Label>
                <Input
                  id="office_address"
                  placeholder="e.g., 123, Main Road"
                  {...register("office_address")}
                />
              </div>

              {/* Logo & Banner URLs */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="office_logo" className="cursor-pointer">
                    Office Logo URL
                  </Label>
                  <Input
                    id="office_logo"
                    placeholder="https://example.com/logo.png"
                    {...register("office_logo")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="office_banner" className="cursor-pointer">
                    Office Banner URL
                  </Label>
                  <Input
                    id="office_banner"
                    placeholder="https://example.com/banner.png"
                    {...register("office_banner")}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="cursor-pointer">
                  Description
                </Label>
                <Input
                  id="description"
                  placeholder="Brief description about the client"
                  {...register("description")}
                />
              </div>

              {/* Flags - Checkboxes */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_mp"
                    checked={formData.is_mp}
                    onCheckedChange={(checked) =>
                      setValue("is_mp", checked as boolean)
                    }
                  />
                  <Label htmlFor="is_mp" className="cursor-pointer">
                    MP
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_mla"
                    checked={formData.is_mla}
                    onCheckedChange={(checked) =>
                      setValue("is_mla", checked as boolean)
                    }
                  />
                  <Label htmlFor="is_mla" className="cursor-pointer">
                    MLA
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_minister"
                    checked={formData.is_minister}
                    onCheckedChange={(checked) =>
                      setValue("is_minister", checked as boolean)
                    }
                  />
                  <Label htmlFor="is_minister" className="cursor-pointer">
                    Minister
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_party_president"
                    checked={formData.is_party_president}
                    onCheckedChange={(checked) =>
                      setValue("is_party_president", checked as boolean)
                    }
                  />
                  <Label
                    htmlFor="is_party_president"
                    className="cursor-pointer"
                  >
                    Party President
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
                    {editingClient ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingClient ? "Update" : "Create"}</>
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
            <DialogTitle>Delete Client</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this client?
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This client can be restored later using the "Restore" option.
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

      {/* ===== RESTORE DIALOG ===== */}
      <Dialog open={isRestoreDialogOpen} onOpenChange={setIsRestoreDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Restore Client</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore this client?
              <br />
              <span className="text-green-600 font-medium mt-2 block">
                ✅ The client will become active again.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsRestoreDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRestore}
              className="bg-green-600 hover:bg-green-700 cursor-pointer"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Restore
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
