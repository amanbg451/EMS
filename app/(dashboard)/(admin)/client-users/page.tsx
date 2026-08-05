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
  Eye,
  EyeOff,
  Building,
  Shield,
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
import { clientUsersAPI, clientsAPI, servicesAPI } from "@/app/services/api";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface Service {
  id: string;
  service_name: string;
  service_code: string;
}

interface Permission {
  service_id: string;
  service_name: string;
  service_code: string;
  can_create: boolean;
  can_read: boolean;
  can_update: boolean;
  can_delete: boolean;
}

type PermissionField = 'can_create' | 'can_read' | 'can_update' | 'can_delete';

interface ClientUser {
  id: string;
  client_id: string;
  full_name: string;
  email: string;
  phone: string;
  is_active: boolean;
  permissions: Permission[] | string[];
}

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function ClientUsersManagement() {
  // ========== STATE ==========
  const [users, setUsers] = useState<ClientUser[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ClientUser | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Form data
  const [formData, setFormData] = useState({
    client_id: "",
    full_name: "",
    email: "",
    phone: "",
    password: "",
    permissions: [] as Permission[],
  });

  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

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

  const fetchServices = async () => {
    try {
      const response = await servicesAPI.getAll();
      setServices(response.services || []);
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

  const fetchUsers = async () => {
    if (!selectedClientId) return;
    try {
      setLoading(true);
      const response = await clientUsersAPI.getAll({
        client_id: selectedClientId,
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage
      });
      
      // Transform permissions if needed
      const transformedUsers = response.items.map((user: any) => {
        // If permissions is an array of strings, convert to Permission objects
        if (user.permissions && user.permissions.length > 0 && typeof user.permissions[0] === 'string') {
          return {
            ...user,
            permissions: user.permissions.map((perm: string) => ({
              service_id: perm,
              service_name: perm,
              service_code: perm,
              can_create: false,
              can_read: true,
              can_update: false,
              can_delete: false
            }))
          };
        }
        return user;
      });
      
      setUsers(transformedUsers);
      setTotalItems(response.total || 0);
    } catch (error) {
      console.error("Error fetching client users:", error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
    fetchServices();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchUsers();
    }
  }, [selectedClientId, currentPage]);

  // ========== CRUD OPERATIONS ==========

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.client_id) errors.client_id = "Please select a client";
    if (!formData.full_name.trim()) errors.full_name = "Full name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    if (!formData.email.includes("@")) errors.email = "Invalid email format";
    if (!editingUser && !formData.password) {
      errors.password = "Password is required for new user";
    }
    if (formData.password && formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingUser) {
        // Update - only include fields that exist in the API
        await clientUsersAPI.update(editingUser.id, {
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
        });
      } else {
        // Create - only include fields that exist in the API
        await clientUsersAPI.create({
          client_id: formData.client_id,
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        });
      }
      await fetchUsers();
      closeDialog();
    } catch (error) {
      console.error("Error saving client user:", error);
    }
  };

  const handleDeactivate = async () => {
    if (!selectedUserId) return;
    try {
      await clientUsersAPI.delete(selectedUserId);
      await fetchUsers();
      setIsDeleteDialogOpen(false);
      setSelectedUserId(null);
    } catch (error) {
      console.error("Error deactivating client user:", error);
    }
  };

  const handleRestore = async () => {
    if (!selectedUserId) return;
    try {
      await clientUsersAPI.restore(selectedUserId);
      await fetchUsers();
      setIsRestoreDialogOpen(false);
      setSelectedUserId(null);
    } catch (error) {
      console.error("Error restoring client user:", error);
    }
  };

  // ========== PERMISSION HANDLERS ==========

  const togglePermission = (serviceId: string, permissionType: PermissionField) => {
    setFormData((prev) => {
      const existing = prev.permissions.find((p) => p.service_id === serviceId);
      if (existing) {
        return {
          ...prev,
          permissions: prev.permissions.map((p) =>
            p.service_id === serviceId
              ? { ...p, [permissionType]: !p[permissionType] }
              : p
          ),
        };
      } else {
        const service = services.find((s) => s.id === serviceId);
        if (!service) return prev;
        const newPermission: Permission = {
          service_id: serviceId,
          service_name: service.service_name,
          service_code: service.service_code,
          can_create: false,
          can_read: false,
          can_update: false,
          can_delete: false,
        };
        newPermission[permissionType] = true;
        return {
          ...prev,
          permissions: [...prev.permissions, newPermission],
        };
      }
    });
  };

  const getPermissionValue = (serviceId: string, permissionType: PermissionField): boolean => {
    const perm = formData.permissions.find((p) => p.service_id === serviceId);
    return perm ? perm[permissionType] : false;
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingUser(null);
    setFormData({
      client_id: selectedClientId || "",
      full_name: "",
      email: "",
      phone: "",
      password: "",
      permissions: [],
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (user: ClientUser) => {
    setEditingUser(user);
    // Convert permissions to Permission[] if needed
    let permissions: Permission[] = [];
    if (Array.isArray(user.permissions)) {
      if (user.permissions.length > 0 && typeof user.permissions[0] === 'string') {
        permissions = (user.permissions as string[]).map((perm: string) => ({
          service_id: perm,
          service_name: perm,
          service_code: perm,
          can_create: false,
          can_read: true,
          can_update: false,
          can_delete: false
        }));
      } else {
        permissions = user.permissions as Permission[];
      }
    }
    
    setFormData({
      client_id: user.client_id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone || "",
      password: "",
      permissions: permissions,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingUser(null);
    setFormData({
      client_id: "",
      full_name: "",
      email: "",
      phone: "",
      password: "",
      permissions: [],
    });
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setSelectedUserId(id);
    setIsDeleteDialogOpen(true);
  };

  const openRestoreDialog = (id: string) => {
    setSelectedUserId(id);
    setIsRestoreDialogOpen(true);
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredUsers = users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== RENDER ==========

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Client Users
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage users for each client
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchUsers} className="h-10">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={openCreateDialog} className="h-10">
            <UserPlus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* ===== CLIENT SELECTOR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="client" className="text-sm font-medium">
                Select Client
              </Label>
              <Select
                value={selectedClientId || ""}
                onValueChange={(value: string | null) => {
                  if (value) {
                    setSelectedClientId(value);
                    setCurrentPage(1);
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
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== CLIENT INFO ===== */}
      {selectedClient && (
        <Card className="border-0 shadow-sm bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Building className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {selectedClient.client_name}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Code: {selectedClient.client_code} • Total Users: {totalItems}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">#</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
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
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    No users found. Click "Add User" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user, index) => {
                  // Safely display permissions
                  const displayPermissions = Array.isArray(user.permissions) 
                    ? user.permissions.map(p => 
                        typeof p === 'string' ? { service_name: p } : p
                      )
                    : [];
                  
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="font-medium">{user.full_name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            user.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          }
                        >
                          {user.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(user)}
                          className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        {user.is_active ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(user.id)}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            title="Deactivate"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openRestoreDialog(user.id)}
                            className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                            title="Restore"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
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
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? "Edit Client User" : "Add Client User"}
            </DialogTitle>
            <DialogDescription>
              {editingUser
                ? "Update the client user details below."
                : "Fill in the details to create a new client user."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Client - Hidden/Disabled */}
            <div className="space-y-2">
              <Label htmlFor="client">Client</Label>
              <Input
                id="client"
                value={selectedClient?.client_name || ""}
                disabled
                className="bg-slate-50 dark:bg-slate-800"
              />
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
                placeholder="user@example.com"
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

            {/* Password */}
            {!editingUser && (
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
              {editingUser ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DEACTIVATE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Deactivate User</DialogTitle>
            <DialogDescription>
              Are you sure you want to deactivate this user?
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This user can be restored later using the "Restore" option.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeactivate}>
              Deactivate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== RESTORE DIALOG ===== */}
      <Dialog open={isRestoreDialogOpen} onOpenChange={setIsRestoreDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Restore User</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore this user?
              <br />
              <span className="text-green-600 font-medium mt-2 block">
                ✅ The user will become active again.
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
    </div>
  );
}