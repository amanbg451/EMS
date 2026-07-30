"use client";

import { useState, useEffect } from "react";
import {
  RefreshCw,
  Plus,
  Trash2,
  X,
  Check,
  Building,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { servicesAPI, clientsAPI } from "@/app/services/api";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface Service {
  id: string;
  service_name: string;
  service_code: string;
  route: string | null;
}

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface ClientService {
  id: string;
  client_id: string;
  service_id: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function ServicesManagement() {
  // ========== STATE ==========
  const [services, setServices] = useState<Service[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientServices, setClientServices] = useState<ClientService[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");

  // Dialog states
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedServiceName, setSelectedServiceName] = useState<string>("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // ========== API CALLS ==========

  const fetchServices = async () => {
    try {
      const response = await servicesAPI.getAll();
      setServices(response.services || []);
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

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

  const fetchClientServices = async (clientId: string) => {
    if (!clientId) return;
    try {
      setLoading(true);
      const response = await servicesAPI.getClientServices(clientId);
      setClientServices(response.items || []);
    } catch (error) {
      console.error("Error fetching client services:", error);
      setClientServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchClientServices(selectedClientId);
    }
  }, [selectedClientId]);

  // ========== CRUD OPERATIONS ==========

  const handleAssignServices = async () => {
    if (!selectedClientId || selectedServices.length === 0) return;

    try {
      await servicesAPI.assignServices(selectedClientId, selectedServices);
      await fetchClientServices(selectedClientId);
      setIsAssignDialogOpen(false);
      setSelectedServices([]);
    } catch (error) {
      console.error("Error assigning services:", error);
    }
  };

  const handleRemoveService = async () => {
    if (!selectedClientId || !selectedServiceId) return;

    try {
      await servicesAPI.removeService(selectedClientId, selectedServiceId);
      await fetchClientServices(selectedClientId);
      setIsRemoveDialogOpen(false);
      setSelectedServiceId(null);
      setSelectedServiceName("");
    } catch (error) {
      console.error("Error removing service:", error);
    }
  };

  const handleRemoveAllServices = async () => {
    if (!selectedClientId) return;

    try {
      await servicesAPI.removeAllServices(selectedClientId);
      await fetchClientServices(selectedClientId);
    } catch (error) {
      console.error("Error removing all services:", error);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openAssignDialog = () => {
    const assignedServiceIds = clientServices.map((cs) => cs.service_id);
    setSelectedServices(assignedServiceIds);
    setIsAssignDialogOpen(true);
  };

  const openRemoveDialog = (serviceId: string, serviceName: string) => {
    setSelectedServiceId(serviceId);
    setSelectedServiceName(serviceName);
    setIsRemoveDialogOpen(true);
  };

  // ========== FILTERING ==========

  const filteredServices = services.filter((service) =>
    service.service_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.service_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ========== RENDER ==========

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Services Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage services and assign them to clients
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchServices} className="h-10">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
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
              {/* FIXED: onValueChange handles string | null */}
              <Select
                value={selectedClientId || ""}
                onValueChange={(value: string | null) => {
                  if (value) {
                    setSelectedClientId(value);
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
            <Button onClick={openAssignDialog} className="h-10">
              <Plus className="h-4 w-4 mr-2" />
              Assign Services
            </Button>
            {clientServices.length > 0 && (
              <Button
                variant="destructive"
                className="h-10"
                onClick={handleRemoveAllServices}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Remove All
              </Button>
            )}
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
                  Code: {selectedClient.client_code} • Total Services: {clientServices.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ===== ASSIGNED SERVICES TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-base font-semibold">
              Assigned Services
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-slate-500">Loading...</div>
          ) : clientServices.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No services assigned to this client.
              <br />
              <span className="text-sm">
                Click "Assign Services" to add services.
              </span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Service Name</TableHead>
                    <TableHead>Service Code</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredServices
                    .filter((service) =>
                      clientServices.some((cs) => cs.service_id === service.id)
                    )
                    .map((service, index) => {
                      const clientService = clientServices.find(
                        (cs) => cs.service_id === service.id
                      );
                      return (
                        <TableRow key={service.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell className="font-medium">
                            {service.service_name}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              {service.service_code}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                clientService?.is_active
                                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                  : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                              }
                            >
                              {clientService?.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                openRemoveDialog(service.id, service.service_name)
                              }
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                              title="Remove Service"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ===== ALL AVAILABLE SERVICES ===== */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            All Available Services
          </CardTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            List of all services available in the system
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {services.map((service) => {
              const isAssigned = clientServices.some(
                (cs) => cs.service_id === service.id
              );
              return (
                <div
                  key={service.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    isAssigned
                      ? "border-green-200 bg-green-50 dark:border-green-900/30 dark:bg-green-950/20"
                      : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/50"
                  }`}
                >
                  <div>
                    <p className="font-medium text-sm text-slate-900 dark:text-white">
                      {service.service_name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {service.service_code}
                    </p>
                  </div>
                  {isAssigned ? (
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                      <Check className="h-3 w-3 mr-1" />
                      Assigned
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-slate-400">
                      Not Assigned
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* ===== ASSIGN SERVICES DIALOG ===== */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Assign Services</DialogTitle>
            <DialogDescription>
              Select services to assign to {selectedClient?.client_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Available Services</Label>
              <div className="space-y-2 max-h-60 overflow-y-auto border rounded-lg p-3">
                {services.map((service) => {
                  const isChecked = selectedServices.includes(service.id);
                  return (
                    <div
                      key={service.id}
                      className="flex items-center space-x-2 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Checkbox
                        id={`service-${service.id}`}
                        checked={isChecked}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedServices([...selectedServices, service.id]);
                          } else {
                            setSelectedServices(
                              selectedServices.filter((id) => id !== service.id)
                            );
                          }
                        }}
                      />
                      <Label
                        htmlFor={`service-${service.id}`}
                        className="cursor-pointer flex-1"
                      >
                        <span className="font-medium">{service.service_name}</span>
                        <span className="text-xs text-slate-500 ml-2 font-mono">
                          {service.service_code}
                        </span>
                      </Label>
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="text-sm text-slate-500">
              Selected: {selectedServices.length} services
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignServices} disabled={selectedServices.length === 0}>
              Assign Services
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== REMOVE SERVICE DIALOG ===== */}
      <Dialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Remove Service</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold">{selectedServiceName}</span> from{" "}
              <span className="font-semibold">{selectedClient?.client_name}</span>?
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This will remove access to this service for the client.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRemoveDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRemoveService}>
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}