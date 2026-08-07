"use client";

import { useState, useEffect, useCallback } from "react";
import {
  RefreshCw,
  Plus,
  Trash2,
  X,
  Check,
  Building,
  Search,
  Loader2,
  WifiOff,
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
import { Card, CardContent } from "@/components/ui/card";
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
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell className="text-right">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded ml-auto"
            />
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};

const ServicesGridSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.1 }}
          className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50"
        >
          <div className="space-y-2">
            <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
          <div className="h-5 w-20 bg-slate-200 dark:bg-slate-700 rounded-full" />
        </motion.div>
      ))}
    </div>
  );
};

export default function ServicesManagement() {
  const [services, setServices] = useState<Service[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientServices, setClientServices] = useState<ClientService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedServiceName, setSelectedServiceName] = useState<string>("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchServices = useCallback(async () => {
    try {
      const response = await servicesAPI.getAll();
      setServices(response.services || []);
    } catch (error) {
      console.error("Error fetching services:", error);
      toast.error("Failed to Load Services", {
        description: "Could not load services list.",
      });
    }
  }, []);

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

  const fetchClientServices = useCallback(async (clientId: string) => {
    if (!clientId) return;
    try {
      setLoading(true);
      setError(null);
      const response = await servicesAPI.getClientServices(clientId);
      setClientServices(response.items || []);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching client services:", error);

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
        setError("❌ Failed to load client services. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load client services. Please refresh.",
        });
      }

      setClientServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
    fetchClients();
  }, [fetchServices, fetchClients]);

  useEffect(() => {
    if (selectedClientId) {
      fetchClientServices(selectedClientId);
    }
  }, [selectedClientId, fetchClientServices]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchClientServices(selectedClientId);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchClientServices, selectedClientId]);

  const handleAssignServices = async () => {
    if (!selectedClientId || selectedServices.length === 0) return;

    setIsSubmitting(true);
    try {
      // ✅ FIX: Convert selected service IDs to service codes
      const serviceCodes = selectedServices
        .map((serviceId) => {
          const service = services.find((s) => s.id === serviceId);
          return service?.service_code;
        })
        .filter((code) => code !== undefined) as string[];

      if (serviceCodes.length === 0) {
        toast.error("Error", {
          description: "No valid services selected.",
        });
        return;
      }

      await servicesAPI.assignServices(selectedClientId, serviceCodes);
      toast.success("Services Assigned", {
        description: `${serviceCodes.length} services assigned to ${selectedClient?.client_name}.`,
      });
      await fetchClientServices(selectedClientId);
      setIsAssignDialogOpen(false);
      setSelectedServices([]);
    } catch (error: any) {
      console.error("Error assigning services:", error);
      const errorMsg =
        error.response?.data?.detail ||
        "Could not assign services. Please try again.";
      toast.error("Assignment Failed", {
        description: errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveService = async () => {
    if (!selectedClientId || !selectedServiceId) return;

    setIsSubmitting(true);
    try {
      await servicesAPI.removeService(selectedClientId, selectedServiceId);
      toast.success("Service Removed", {
        description: `${selectedServiceName} has been removed from ${selectedClient?.client_name}.`,
      });
      await fetchClientServices(selectedClientId);
      setIsRemoveDialogOpen(false);
      setSelectedServiceId(null);
      setSelectedServiceName("");
    } catch (error) {
      console.error("Error removing service:", error);
      toast.error("Remove Failed", {
        description: "Could not remove service. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveAllServices = async () => {
    if (!selectedClientId) return;

    if (
      !confirm(
        `Are you sure you want to remove all services from ${selectedClient?.client_name}?`
      )
    )
      return;

    try {
      await servicesAPI.removeAllServices(selectedClientId);
      toast.success("All Services Removed", {
        description: `All services removed from ${selectedClient?.client_name}.`,
      });
      await fetchClientServices(selectedClientId);
    } catch (error) {
      console.error("Error removing all services:", error);
      toast.error("Remove Failed", {
        description: "Could not remove all services. Please try again.",
      });
    }
  };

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

  const clearSearch = () => {
    setSearchTerm("");
  };

  const filteredServices = services.filter(
    (service) =>
      service.service_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.service_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedClient = clients.find((c) => c.id === selectedClientId);
  const assignedServiceIds = clientServices.map((cs) => cs.service_id);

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
            Services Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage services and assign them to clients
          </p>
        </div>
      </div>

      {/* ===== CLIENT SELECTOR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="client" className="text-sm font-medium cursor-pointer">
                Select Client
              </Label>
              <Select
                value={selectedClientId || ""}
                onValueChange={(value: string | null) => {
                  if (value) {
                    setSelectedClientId(value);
                  }
                }}
              >
                <SelectTrigger className="h-10 mt-1 cursor-pointer">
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
            <div className="flex items-center gap-2">
              <Button
                onClick={openAssignDialog}
                className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
              >
                <Plus className="h-4 w-4 mr-2" />
                Assign Services
              </Button>
              {clientServices.length > 0 && (
                <Button
                  variant="destructive"
                  className="h-10 cursor-pointer"
                  onClick={handleRemoveAllServices}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove All
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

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
              onClick={() => fetchClientServices(selectedClientId)}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== ASSIGNED SERVICES TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 pb-0">
            <div className="flex items-center gap-3">
              <Building className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {selectedClient?.client_name || "Select a client"}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {selectedClient?.client_code} • {clientServices.length} services assigned
                </p>
              </div>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-10 h-9"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto p-4 pt-3">
            <Table>
              {loading ? (
                <TableSkeleton rows={5} />
              ) : clientServices.length === 0 ? (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                      No services assigned to this client.
                      <br />
                      <span className="text-sm">
                        Click "Assign Services" to add services.
                      </span>
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : (
                <>
                  <TableHeader>
                    <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                      <TableHead className="w-12 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        S.No.
                      </TableHead>
                      <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Service Name
                      </TableHead>
                      <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Service Code
                      </TableHead>
                      <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Status
                      </TableHead>
                      <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence>
                      {filteredServices
                        .filter((service) =>
                          clientServices.some((cs) => cs.service_id === service.id)
                        )
                        .map((service, index) => {
                          const clientService = clientServices.find(
                            (cs) => cs.service_id === service.id
                          );
                          return (
                            <motion.tr
                              key={service.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              transition={{ duration: 0.2, delay: index * 0.05 }}
                              className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                            >
                              <TableCell className="text-sm text-slate-500">
                                {index + 1}
                              </TableCell>
                              <TableCell className="font-medium text-slate-900 dark:text-white">
                                {service.service_name}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="font-mono">
                                  {service.service_code}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    clientService?.is_active
                                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                  }`}
                                >
                                  {clientService?.is_active ? "Active" : "Inactive"}
                                </span>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    openRemoveDialog(service.id, service.service_name)
                                  }
                                  className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                                  title="Remove Service"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </motion.tr>
                          );
                        })}
                    </AnimatePresence>
                  </TableBody>
                </>
              )}
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ===== ALL AVAILABLE SERVICES ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                All Available Services
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                List of all services available in the system
              </p>
            </div>
            <Button
              variant="outline"
              onClick={fetchServices}
              className="h-9 cursor-pointer"
              disabled={loading}
            >
              <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
              Refresh
            </Button>
          </div>

          {loading ? (
            <ServicesGridSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {services.map((service) => {
                const isAssigned = assignedServiceIds.includes(service.id);
                return (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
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
                  </motion.div>
                );
              })}
            </div>
          )}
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
              <Label className="cursor-pointer">Available Services</Label>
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
              Selected: <span className="font-medium">{selectedServices.length}</span> services
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAssignDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssignServices}
              disabled={selectedServices.length === 0 || isSubmitting}
              className="bg-red-600 hover:bg-red-700 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Assigning...
                </>
              ) : (
                "Assign Services"
              )}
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
            <Button
              variant="outline"
              onClick={() => setIsRemoveDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveService}
              disabled={isSubmitting}
              className="cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Removing...
                </>
              ) : (
                "Remove"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}