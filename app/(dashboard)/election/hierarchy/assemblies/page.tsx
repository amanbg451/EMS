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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
import { hierarchyAPI } from "@/app/services/api";

interface PCDistrict {
  id: string;
  name: string;
  code: string;
}

interface Assembly {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  pc_district_id: string;
  pc_district_name: string;
  state_name: string;
  country_name: string;
  assembly_number: number;
  constituency_type: string | null;
  population: string;
  block_count: number;
  created_at: string;
  updated_at: string;
}

export default function AssembliesManagement() {
  const [assemblies, setAssemblies] = useState<Assembly[]>([]);
  const [pcDistricts, setPcDistricts] = useState<PCDistrict[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Assembly | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    pc_district_id: "",
    assembly_number: 0,
    constituency_type: "",
    population: "",
    is_active: true,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const fetchPcDistricts = async () => {
    try {
      const response = await hierarchyAPI.pcDistricts.getAll();
      setPcDistricts(response || []);
    } catch (error) {
      console.error("Error fetching PC Districts:", error);
    }
  };

  const fetchAssemblies = async () => {
    try {
      setLoading(true);
      const response = await hierarchyAPI.assemblies.getAll();
      setAssemblies(response || []);
    } catch (error) {
      console.error("Error fetching Assemblies:", error);
      setAssemblies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssemblies();
    fetchPcDistricts();
  }, []);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Name is required";
    if (!formData.code.trim()) errors.code = "Code is required";
    if (!formData.pc_district_id)
      errors.pc_district_id = "Please select a PC District";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingItem) {
        await hierarchyAPI.assemblies.update(editingItem.id, formData);
      } else {
        await hierarchyAPI.assemblies.create(formData);
      }
      await fetchAssemblies();
      closeDialog();
    } catch (error) {
      console.error("Error saving Assembly:", error);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await hierarchyAPI.assemblies.delete(deletingId);
      await fetchAssemblies();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting Assembly:", error);
    }
  };

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      code: "",
      pc_district_id: "",
      assembly_number: 0,
      constituency_type: "",
      population: "",
      is_active: true,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: Assembly) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      code: item.code,
      pc_district_id: item.pc_district_id,
      assembly_number: item.assembly_number || 0,
      constituency_type: item.constituency_type || "",
      population: item.population || "",
      is_active: item.is_active,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
    setFormData({
      name: "",
      code: "",
      pc_district_id: "",
      assembly_number: 0,
      constituency_type: "",
      population: "",
      is_active: true,
    });
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  const filteredItems = assemblies.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Assemblies
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage all Assembly Constituencies in the system
          </p>
        </div>
        <Button onClick={openCreateDialog} className="h-10">
          <Plus className="h-4 w-4 mr-2" />
          Add Assembly
        </Button>
      </div>

      {/* ===== SEARCH BAR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={fetchAssemblies}
              className="h-10"
            >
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
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>PC District</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">Blocks</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-slate-500"
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : paginatedItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-slate-500"
                  >
                    No Assemblies found. Click "Add Assembly" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedItems.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {item.code}
                    </TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.pc_district_name || "-"}</TableCell>
                    <TableCell>{item.state_name || "-"}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.is_active
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        }`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-medium">
                        {item.block_count || 0}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(item)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(item.id)}
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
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
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, filteredItems.length)} of{" "}
            {filteredItems.length} entries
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
              {editingItem ? "Edit Assembly" : "Add Assembly"}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Update the Assembly details below."
                : "Fill in the details to create a new Assembly."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* PC District Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="pc_district_id">PC District *</Label>
              <Select
                value={formData.pc_district_id || ""}
                onValueChange={(value) => {
                  setFormData({ ...formData });
                  if (formErrors.pc_district_id) {
                    setFormErrors({ ...formErrors, pc_district_id: "" });
                  }
                }}
              >
                <SelectTrigger
                  className={formErrors.pc_district_id ? "border-red-500" : ""}
                >
                  <SelectValue placeholder="Select a PC District" />
                </SelectTrigger>
                <SelectContent>
                  {pcDistricts.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.pc_district_id && (
                <p className="text-sm text-red-500">
                  {formErrors.pc_district_id}
                </p>
              )}
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Assembly Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Rajnagar"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className={formErrors.name ? "border-red-500" : ""}
              />
              {formErrors.name && (
                <p className="text-sm text-red-500">{formErrors.name}</p>
              )}
            </div>

            {/* Code */}
            <div className="space-y-2">
              <Label htmlFor="code">Assembly Code *</Label>
              <Input
                id="code"
                placeholder="e.g., 0001"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                className={formErrors.code ? "border-red-500" : ""}
              />
              {formErrors.code && (
                <p className="text-sm text-red-500">{formErrors.code}</p>
              )}
            </div>

            {/* Assembly Number */}
            <div className="space-y-2">
              <Label htmlFor="assembly_number">Assembly Number</Label>
              <Input
                id="assembly_number"
                type="number"
                placeholder="e.g., 1"
                value={formData.assembly_number}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    assembly_number: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>

            {/* Constituency Type */}
            <div className="space-y-2">
              <Label htmlFor="constituency_type">Constituency Type</Label>
              <Input
                id="constituency_type"
                placeholder="e.g., General, SC, ST"
                value={formData.constituency_type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    constituency_type: e.target.value,
                  })
                }
              />
            </div>

            {/* Population */}
            <div className="space-y-2">
              <Label htmlFor="population">Population</Label>
              <Input
                id="population"
                placeholder="e.g., 250,000"
                value={formData.population}
                onChange={(e) =>
                  setFormData({ ...formData, population: e.target.value })
                }
              />
            </div>

            {/* Is Active */}
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked as boolean })
                }
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                Active
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingItem ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Assembly</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this Assembly? This action cannot
              be undone.
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                Note: Assemblies with associated Blocks cannot be deleted.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
