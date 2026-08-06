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
  RotateCcw,
  Key,
  Eye,
  EyeOff,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clientAdminsAPI, clientsAPI } from "@/app/services/api";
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

interface ClientAdmin {
  id: string;
  client_id: string;
  full_name: string;
  email: string;
  phone: string;
  employee_id: string;
  profile_image: string;
  is_active: boolean;
  last_login: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

const clientAdminSchema = z.object({
  client_id: z.string().min(1, "Please select a client"),
  full_name: z.string().min(1, "Full name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  phone: z.string().optional(),
  employee_id: z.string().optional(),
  profile_image: z.string().optional(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional()
    .or(z.literal("")),
});

const passwordChangeSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: z
      .string()
      .min(6, "New password must be at least 6 characters"),
    confirm_password: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type ClientAdminFormData = z.infer<typeof clientAdminSchema>;
type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>;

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
              className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded"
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

export default function ClientAdminsManagement() {
  const [clientAdmins, setClientAdmins] = useState<ClientAdmin[]>([]);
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
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<ClientAdmin | null>(null);
  const [selectedAdminId, setSelectedAdminId] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ClientAdminFormData>({
    resolver: zodResolver(clientAdminSchema) as any,
    defaultValues: {
      client_id: "",
      full_name: "",
      email: "",
      phone: "",
      employee_id: "",
      profile_image: "",
      password: "",
    },
  });

  const formData = watch();

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordChangeFormData>({
    resolver: zodResolver(passwordChangeSchema) as any,
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const fetchClients = useCallback(async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  }, []);

  const fetchClientAdmins = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await clientAdminsAPI.getAll(
        (currentPage - 1) * itemsPerPage,
        itemsPerPage,
      );
      setClientAdmins(response.items || []);
      setTotalItems(response.total || 0);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching client admins:", error);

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
        setError("❌ Failed to load client admins. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load client admins. Please refresh.",
        });
      }

      setClientAdmins([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    fetchClientAdmins();
    fetchClients();
  }, [fetchClientAdmins, fetchClients]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchClientAdmins();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchClientAdmins]);

  const onSubmit = async (data: ClientAdminFormData) => {
    setIsSubmitting(true);

    try {
      if (editingAdmin) {
        await clientAdminsAPI.update(editingAdmin.id, {
          full_name: data.full_name,
          email: data.email,
          phone: data.phone || "",
          employee_id: data.employee_id || "",
          profile_image: data.profile_image || undefined,
        });
        toast.success("Updated Successfully", {
          description: `${data.full_name} has been updated.`,
        });
      } else {
        await clientAdminsAPI.create({
          client_id: data.client_id,
          full_name: data.full_name,
          email: data.email,
          phone: data.phone || "",
          employee_id: data.employee_id || "",
          profile_image: data.profile_image || undefined,
          password: data.password || "",
        });
        toast.success("Created Successfully", {
          description: `${data.full_name} has been added as client admin.`,
        });
      }
      await fetchClientAdmins();
      closeDialog();
    } catch (error) {
      console.error("Error saving client admin:", error);
      toast.error("Operation Failed", {
        description: "Could not save client admin. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedAdminId) return;

    try {
      await clientAdminsAPI.delete(selectedAdminId);
      toast.success("Deleted Successfully", {
        description: "Client admin has been deleted. Can be restored later.",
      });
      await fetchClientAdmins();
      setIsDeleteDialogOpen(false);
      setSelectedAdminId(null);
    } catch (error) {
      console.error("Error deleting client admin:", error);
      toast.error("Delete Failed", {
        description: "Could not delete client admin. Please try again.",
      });
    }
  };

  const handleRestore = async () => {
    if (!selectedAdminId) return;

    try {
      await clientAdminsAPI.restore(selectedAdminId);
      toast.success("Restored Successfully", {
        description: "Client admin has been restored and is now active.",
      });
      await fetchClientAdmins();
      setIsRestoreDialogOpen(false);
      setSelectedAdminId(null);
    } catch (error) {
      console.error("Error restoring client admin:", error);
      toast.error("Restore Failed", {
        description: "Could not restore client admin. Please try again.",
      });
    }
  };

  const handleChangePassword = async (data: PasswordChangeFormData) => {
    if (!selectedAdminId) return;

    try {
      await clientAdminsAPI.changePassword(selectedAdminId, {
        current_password: data.current_password,
        new_password: data.new_password,
        confirm_password: data.confirm_password,
      });
      toast.success("Password Changed", {
        description: "Password has been changed successfully.",
      });
      setIsPasswordDialogOpen(false);
      setSelectedAdminId(null);
      resetPassword();
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error("Password Change Failed", {
        description: "Could not change password. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingAdmin(null);
    setShowPassword(false);
    reset({
      client_id: "",
      full_name: "",
      email: "",
      phone: "",
      employee_id: "",
      profile_image: "",
      password: "",
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (admin: ClientAdmin) => {
    setEditingAdmin(admin);
    setShowPassword(false);
    reset({
      client_id: admin.client_id,
      full_name: admin.full_name,
      email: admin.email,
      phone: admin.phone || "",
      employee_id: admin.employee_id || "",
      profile_image: admin.profile_image || "",
      password: "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingAdmin(null);
    setShowPassword(false);
    reset({
      client_id: "",
      full_name: "",
      email: "",
      phone: "",
      employee_id: "",
      profile_image: "",
      password: "",
    });
  };

  const openDeleteDialog = (id: string) => {
    setSelectedAdminId(id);
    setIsDeleteDialogOpen(true);
  };

  const openRestoreDialog = (id: string) => {
    setSelectedAdminId(id);
    setIsRestoreDialogOpen(true);
  };

  const openPasswordDialog = (id: string) => {
    setSelectedAdminId(id);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    resetPassword({
      current_password: "",
      new_password: "",
      confirm_password: "",
    });
    setIsPasswordDialogOpen(true);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const filteredAdmins = clientAdmins.filter(
    (admin) =>
      admin.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchTerm.toLowerCase()),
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
            Client Admins
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage all client administrators
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Add Client Admin
        </Button>
      </div>

      {/* ===== SEARCH BAR ===== */}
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
            onClick={() => fetchClientAdmins()}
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
              onClick={() => fetchClientAdmins()}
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
                  Name
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Email
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Phone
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
            ) : filteredAdmins.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-slate-500"
                  >
                    {error
                      ? "Unable to load data"
                      : "No client admins found. Click 'Add Client Admin' to create one."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {filteredAdmins.map((admin, index) => (
                    <motion.tr
                      key={admin.id}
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
                        {admin.full_name}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {admin.email}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {admin.phone || "-"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            admin.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          }`}
                        >
                          {admin.is_active ? "Active" : "Inactive"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Edit */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(admin)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          {/* Change Password */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openPasswordDialog(admin.id)}
                            className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer"
                            title="Change Password"
                          >
                            <Key className="h-4 w-4" />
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
                                onClick={() => openDeleteDialog(admin.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer text-green-600 focus:text-green-600"
                                onClick={() => openRestoreDialog(admin.id)}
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
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingAdmin ? "Edit Client Admin" : "Add Client Admin"}
            </DialogTitle>
            <DialogDescription>
              {editingAdmin
                ? "Update the client admin details below."
                : "Fill in the details to create a new client admin."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              {/* Client Dropdown */}
              <div className="space-y-2">
                <Label htmlFor="client_id" className="cursor-pointer">
                  Client <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.client_id || ""}
                  onValueChange={(value) => {
                    setValue("client_id", value ?? "");
                  }}
                >
                  <SelectTrigger
                    className={errors.client_id ? "border-red-500" : ""}
                  >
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
                {errors.client_id && (
                  <p className="text-sm text-red-500">
                    {errors.client_id.message}
                  </p>
                )}
              </div>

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
                  <p className="text-sm text-red-500">
                    {errors.full_name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="cursor-pointer">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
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

              {/* Employee ID */}
              <div className="space-y-2">
                <Label htmlFor="employee_id" className="cursor-pointer">
                  Employee ID
                </Label>
                <Input
                  id="employee_id"
                  placeholder="e.g., EMP001"
                  {...register("employee_id")}
                />
              </div>

              {/* Profile Image */}
              <div className="space-y-2">
                <Label htmlFor="profile_image" className="cursor-pointer">
                  Profile Image URL
                </Label>
                <Input
                  id="profile_image"
                  placeholder="https://example.com/photo.jpg"
                  {...register("profile_image")}
                />
              </div>

              {/* Password with Toggle */}
              {!editingAdmin ? (
                <div className="space-y-2">
                  <Label htmlFor="password" className="cursor-pointer">
                    Password <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Min 6 characters"
                      className={
                        errors.password ? "border-red-500 pr-10" : "pr-10"
                      }
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-red-500">
                      {errors.password.message}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="password" className="cursor-pointer">
                    Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Leave blank to keep current password"
                      className="pr-10"
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}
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
                    {editingAdmin ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingAdmin ? "Update" : "Create"}</>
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
            <DialogTitle>Delete Client Admin</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this client admin?
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This admin can be restored later using the "Restore" option.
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
            <DialogTitle>Restore Client Admin</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore this client admin?
              <br />
              <span className="text-green-600 font-medium mt-2 block">
                ✅ The admin will become active again.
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

      {/* ===== CHANGE PASSWORD DIALOG ===== */}
      <Dialog
        open={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter the current and new password for this admin.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePasswordSubmit(handleChangePassword)}>
            <div className="space-y-4 py-4">
              {/* Current Password */}
              <div className="space-y-2">
                <Label htmlFor="current_password" className="cursor-pointer">
                  Current Password <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="current_password"
                    type={showCurrentPassword ? "text" : "password"}
                    placeholder="Enter current password"
                    className={
                      passwordErrors.current_password
                        ? "border-red-500 pr-10"
                        : "pr-10"
                    }
                    {...registerPassword("current_password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordErrors.current_password && (
                  <p className="text-sm text-red-500">
                    {passwordErrors.current_password.message}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div className="space-y-2">
                <Label htmlFor="new_password" className="cursor-pointer">
                  New Password <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="new_password"
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Min 6 characters"
                    className={
                      passwordErrors.new_password
                        ? "border-red-500 pr-10"
                        : "pr-10"
                    }
                    {...registerPassword("new_password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordErrors.new_password && (
                  <p className="text-sm text-red-500">
                    {passwordErrors.new_password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirm_password" className="cursor-pointer">
                  Confirm Password <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="confirm_password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter new password"
                    className={
                      passwordErrors.confirm_password
                        ? "border-red-500 pr-10"
                        : "pr-10"
                    }
                    {...registerPassword("confirm_password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordErrors.confirm_password && (
                  <p className="text-sm text-red-500">
                    {passwordErrors.confirm_password.message}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPasswordDialogOpen(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-amber-600 hover:bg-amber-700 cursor-pointer"
              >
                <Key className="mr-2 h-4 w-4" />
                Change Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
