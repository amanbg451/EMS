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
  Building,
  RotateCcw,
  User,
  Users,
  Award,
  Briefcase,
  MapPin,
  Mail,
  Phone,
  Globe,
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

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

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

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function ClientsManagement() {
  // ========== STATE ==========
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
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Form data
  const [formData, setFormData] = useState({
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

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // ========== API CALLS ==========

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await clientsAPI.getAll(
        (currentPage - 1) * itemsPerPage,
        itemsPerPage
      );
      setClients(response.items || []);
      setTotalItems(response.total || 0);
    } catch (error) {
      console.error("Error fetching clients:", error);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [currentPage]);

  // ========== CRUD OPERATIONS ==========

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.client_code.trim()) errors.client_code = "Client code is required";
    if (!formData.client_name.trim()) errors.client_name = "Client name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    if (!formData.email.includes("@")) errors.email = "Invalid email format";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingClient) {
        await clientsAPI.update(editingClient.id, formData);
      } else {
        await clientsAPI.create(formData);
      }
      await fetchClients();
      closeDialog();
    } catch (error) {
      console.error("Error saving client:", error);
    }
  };

  const handleDelete = async () => {
    if (!selectedClientId) return;
    try {
      await clientsAPI.delete(selectedClientId);
      await fetchClients();
      setIsDeleteDialogOpen(false);
      setSelectedClientId(null);
    } catch (error) {
      console.error("Error deleting client:", error);
    }
  };

  const handleRestore = async () => {
    if (!selectedClientId) return;
    try {
      await clientsAPI.restore(selectedClientId);
      await fetchClients();
      setIsRestoreDialogOpen(false);
      setSelectedClientId(null);
    } catch (error) {
      console.error("Error restoring client:", error);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingClient(null);
    setFormData({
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
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (client: Client) => {
    setEditingClient(client);
    setFormData({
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
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingClient(null);
    setFormData({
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
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setSelectedClientId(id);
    setIsDeleteDialogOpen(true);
  };

  const openRestoreDialog = (id: string) => {
    setSelectedClientId(id);
    setIsRestoreDialogOpen(true);
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredClients = clients.filter(
    (client) =>
      client.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.client_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== RENDER ==========

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Clients
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage all clients in the system
          </p>
        </div>
        <Button onClick={openCreateDialog} className="h-10">
          <Plus className="h-4 w-4 mr-2" />
          Add Client
        </Button>
      </div>

      {/* ===== SEARCH BAR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name, code or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
            <Button variant="outline" onClick={fetchClients} className="h-10">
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
                <TableHead>Client Code</TableHead>
                <TableHead>Client Name</TableHead>
                <TableHead>Party</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : filteredClients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                    No clients found. Click "Add Client" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredClients.map((client, index) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{client.client_code}</TableCell>
                    <TableCell className="font-medium">{client.client_name}</TableCell>
                    <TableCell>{client.party || "-"}</TableCell>
                    <TableCell>{client.email}</TableCell>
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
                        {!client.is_mp && !client.is_mla && !client.is_minister && !client.is_party_president && (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {/* Edit */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(client)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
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
          <div className="space-y-4 py-4">
            {/* Client Code */}
            <div className="space-y-2">
              <Label htmlFor="client_code">Client Code *</Label>
              <Input
                id="client_code"
                placeholder="e.g., CLIENT001"
                value={formData.client_code}
                onChange={(e) => setFormData({ ...formData, client_code: e.target.value })}
                className={formErrors.client_code ? "border-red-500" : ""}
              />
              {formErrors.client_code && (
                <p className="text-sm text-red-500">{formErrors.client_code}</p>
              )}
            </div>

            {/* Client Name */}
            <div className="space-y-2">
              <Label htmlFor="client_name">Client Name *</Label>
              <Input
                id="client_name"
                placeholder="e.g., Leadtech"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                className={formErrors.client_name ? "border-red-500" : ""}
              />
              {formErrors.client_name && (
                <p className="text-sm text-red-500">{formErrors.client_name}</p>
              )}
            </div>

            {/* Party */}
            <div className="space-y-2">
              <Label htmlFor="party">Party</Label>
              <Input
                id="party"
                placeholder="e.g., Janta Party"
                value={formData.party}
                onChange={(e) => setFormData({ ...formData, party: e.target.value })}
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="client@example.com"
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

            {/* Address Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="constituency">Constituency</Label>
                <Input
                  id="constituency"
                  placeholder="e.g., Lucknow Central"
                  value={formData.constituency}
                  onChange={(e) => setFormData({ ...formData, constituency: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  placeholder="e.g., Uttar Pradesh"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <Input
                  id="district"
                  placeholder="e.g., Lucknow"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  placeholder="e.g., Lucknow"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
            </div>

            {/* Pincode */}
            <div className="space-y-2">
              <Label htmlFor="pincode">Pincode</Label>
              <Input
                id="pincode"
                placeholder="e.g., 226001"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
              />
            </div>

            {/* Office Address */}
            <div className="space-y-2">
              <Label htmlFor="office_address">Office Address</Label>
              <Input
                id="office_address"
                placeholder="e.g., 123, Main Road"
                value={formData.office_address}
                onChange={(e) => setFormData({ ...formData, office_address: e.target.value })}
              />
            </div>

            {/* Logo & Banner URLs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="office_logo">Office Logo URL</Label>
                <Input
                  id="office_logo"
                  placeholder="https://example.com/logo.png"
                  value={formData.office_logo}
                  onChange={(e) => setFormData({ ...formData, office_logo: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="office_banner">Office Banner URL</Label>
                <Input
                  id="office_banner"
                  placeholder="https://example.com/banner.png"
                  value={formData.office_banner}
                  onChange={(e) => setFormData({ ...formData, office_banner: e.target.value })}
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Brief description about the client"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* Flags */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_mp"
                  checked={formData.is_mp}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_mp: checked as boolean })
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
                    setFormData({ ...formData, is_mla: checked as boolean })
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
                    setFormData({ ...formData, is_minister: checked as boolean })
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
                    setFormData({ ...formData, is_party_president: checked as boolean })
                  }
                />
                <Label htmlFor="is_party_president" className="cursor-pointer">
                  Party President
                </Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingClient ? "Update" : "Create"}
            </Button>
          </DialogFooter>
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