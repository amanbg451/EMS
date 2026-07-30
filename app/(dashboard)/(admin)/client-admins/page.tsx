"use client";

import { useState, useEffect } from "react";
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

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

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

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function ClientAdminsManagement() {
  // ========== STATE ==========
  const [clientAdmins, setClientAdmins] = useState<ClientAdmin[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<ClientAdmin | null>(null);
  const [selectedAdminId, setSelectedAdminId] = useState<string | null>(null);

  // Form data
  const [formData, setFormData] = useState({
    client_id: "",
    full_name: "",
    email: "",
    phone: "",
    employee_id: "",
    profile_image: "",
    password: "",
  });

  // Password change form
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});

  // ========== API CALLS ==========

  const fetchClients = async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  const fetchClientAdmins = async () => {
    try {
      setLoading(true);
      const response = await clientAdminsAPI.getAll(
        (currentPage - 1) * itemsPerPage,
        itemsPerPage
      );
      setClientAdmins(response.items || []);
      setTotalItems(response.total || 0);
    } catch (error) {
      console.error("Error fetching client admins:", error);
      setClientAdmins([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientAdmins();
    fetchClients();
  }, [currentPage]);

  // ========== CRUD OPERATIONS ==========

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.client_id) errors.client_id = "Please select a client";
    if (!formData.full_name.trim()) errors.full_name = "Full name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    if (!formData.email.includes("@")) errors.email = "Invalid email format";
    if (!editingAdmin && !formData.password) {
      errors.password = "Password is required for new admin";
    }
    if (formData.password && formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePassword = () => {
    const errors: Record<string, string> = {};
    if (!passwordData.current_password) {
      errors.current_password = "Current password is required";
    }
    if (!passwordData.new_password) {
      errors.new_password = "New password is required";
    }
    if (passwordData.new_password.length < 6) {
      errors.new_password = "Password must be at least 6 characters";
    }
    if (passwordData.new_password !== passwordData.confirm_password) {
      errors.confirm_password = "Passwords do not match";
    }
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingAdmin) {
        await clientAdminsAPI.update(editingAdmin.id, {
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          employee_id: formData.employee_id,
          profile_image: formData.profile_image || undefined,
        });
      } else {
        await clientAdminsAPI.create({
          client_id: formData.client_id,
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          employee_id: formData.employee_id,
          profile_image: formData.profile_image || undefined,
          password: formData.password,
        });
      }
      await fetchClientAdmins();
      closeDialog();
    } catch (error) {
      console.error("Error saving client admin:", error);
    }
  };

  const handleDelete = async () => {
    if (!selectedAdminId) return;
    try {
      await clientAdminsAPI.delete(selectedAdminId);
      await fetchClientAdmins();
      setIsDeleteDialogOpen(false);
      setSelectedAdminId(null);
    } catch (error) {
      console.error("Error deleting client admin:", error);
    }
  };

  const handleRestore = async () => {
    if (!selectedAdminId) return;
    try {
      await clientAdminsAPI.restore(selectedAdminId);
      await fetchClientAdmins();
      setIsRestoreDialogOpen(false);
      setSelectedAdminId(null);
    } catch (error) {
      console.error("Error restoring client admin:", error);
    }
  };

  const handleChangePassword = async () => {
    if (!validatePassword() || !selectedAdminId) return;
    try {
      await clientAdminsAPI.changePassword(selectedAdminId, passwordData);
      setIsPasswordDialogOpen(false);
      setSelectedAdminId(null);
      setPasswordData({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (error) {
      console.error("Error changing password:", error);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingAdmin(null);
    setFormData({
      client_id: "",
      full_name: "",
      email: "",
      phone: "",
      employee_id: "",
      profile_image: "",
      password: "",
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (admin: ClientAdmin) => {
    setEditingAdmin(admin);
    setFormData({
      client_id: admin.client_id,
      full_name: admin.full_name,
      email: admin.email,
      phone: admin.phone || "",
      employee_id: admin.employee_id || "",
      profile_image: admin.profile_image || "",
      password: "",
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingAdmin(null);
    setFormData({
      client_id: "",
      full_name: "",
      email: "",
      phone: "",
      employee_id: "",
      profile_image: "",
      password: "",
    });
    setFormErrors({});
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
    setPasswordData({
      current_password: "",
      new_password: "",
      confirm_password: "",
    });
    setPasswordErrors({});
    setIsPasswordDialogOpen(true);
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredAdmins = clientAdmins.filter(
    (admin) =>
      admin.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== RENDER ==========

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Client Admins
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage all client administrators
          </p>
        </div>
        <Button onClick={openCreateDialog} className="h-10">
          <UserPlus className="h-4 w-4 mr-2" />
          Add Client Admin
        </Button>
      </div>

      {/* ===== SEARCH BAR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
            <Button variant="outline" onClick={fetchClientAdmins} className="h-10">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">#</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : filteredAdmins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    No client admins found. Click "Add Client Admin" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAdmins.map((admin, index) => (
                  <TableRow key={admin.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-medium">{admin.full_name}</TableCell>
                    <TableCell>{admin.email}</TableCell>
                    <TableCell>{admin.phone || "-"}</TableCell>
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
                      {/* Edit */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(admin)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>

                      {/* Change Password */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openPasswordDialog(admin.id)}
                        className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        title="Change Password"
                      >
                        <Key className="h-4 w-4" />
                      </Button>

                      {/* Delete Dropdown */}
                      <DropdownMenu>
                        <DropdownMenuTrigger className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-red-50 text-red-600 hover:text-red-700 focus:outline-none cursor-pointer">
                          <Trash2 className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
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
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} entries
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
          <div className="space-y-4 py-4">
            {/* Client Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="client_id">Client *</Label>
              <Select
                value={formData.client_id || ""}
                onValueChange={(value) => {
                  setFormData({ ...formData });
                  if (formErrors.client_id) {
                    setFormErrors({ ...formErrors, client_id: "" });
                  }
                }}
              >
                <SelectTrigger className={formErrors.client_id ? "border-red-500" : ""}>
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
              {formErrors.client_id && (
                <p className="text-sm text-red-500">{formErrors.client_id}</p>
              )}
            </div>

            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input
                id="full_name"
                placeholder="e.g., John Doe"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className={formErrors.full_name ? "border-red-500" : ""}
              />
              {formErrors.full_name && (
                <p className="text-sm text-red-500">{formErrors.full_name}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={formErrors.email ? "border-red-500" : ""}
              />
              {formErrors.email && (
                <p className="text-sm text-red-500">{formErrors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                placeholder="e.g., 9876543210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            {/* Employee ID */}
            <div className="space-y-2">
              <Label htmlFor="employee_id">Employee ID</Label>
              <Input
                id="employee_id"
                placeholder="e.g., EMP001"
                value={formData.employee_id}
                onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
              />
            </div>

            {/* Profile Image */}
            <div className="space-y-2">
              <Label htmlFor="profile_image">Profile Image URL</Label>
              <Input
                id="profile_image"
                placeholder="https://example.com/photo.jpg"
                value={formData.profile_image}
                onChange={(e) => setFormData({ ...formData, profile_image: e.target.value })}
              />
            </div>

            {/* Password (only for new admin) */}
            {!editingAdmin && (
              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={formErrors.password ? "border-red-500" : ""}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="text-sm text-red-500">{formErrors.password}</p>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingAdmin ? "Update" : "Create"}
            </Button>
          </DialogFooter>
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
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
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
            <Button variant="outline" onClick={() => setIsRestoreDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRestore}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Restore
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== CHANGE PASSWORD DIALOG ===== */}
      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter the current and new password for this admin.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="current_password">Current Password *</Label>
              <Input
                id="current_password"
                type="password"
                placeholder="Enter current password"
                value={passwordData.current_password}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, current_password: e.target.value })
                }
                className={passwordErrors.current_password ? "border-red-500" : ""}
              />
              {passwordErrors.current_password && (
                <p className="text-sm text-red-500">{passwordErrors.current_password}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="new_password">New Password *</Label>
              <Input
                id="new_password"
                type="password"
                placeholder="Min 6 characters"
                value={passwordData.new_password}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, new_password: e.target.value })
                }
                className={passwordErrors.new_password ? "border-red-500" : ""}
              />
              {passwordErrors.new_password && (
                <p className="text-sm text-red-500">{passwordErrors.new_password}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm_password">Confirm Password *</Label>
              <Input
                id="confirm_password"
                type="password"
                placeholder="Re-enter new password"
                value={passwordData.confirm_password}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, confirm_password: e.target.value })
                }
                className={passwordErrors.confirm_password ? "border-red-500" : ""}
              />
              {passwordErrors.confirm_password && (
                <p className="text-sm text-red-500">{passwordErrors.confirm_password}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPasswordDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleChangePassword}>
              <Key className="mr-2 h-4 w-4" />
              Change Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}