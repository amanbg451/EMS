"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import L from "leaflet";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  FolderOpen,
  CheckCircle,
  CheckCircle2,
  IndianRupee,
  Building,
  Calendar,
  MapPin,
  X,
  Loader2,
  RefreshCw,
  Wallet,
  User,
  Printer,
  Download,
  Eye,
  WifiOff,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  mlaladAPI,
  clientsAPI,
  type MlaLadProject,
  type DashboardSummary,
  type MlaLadFilters,
  type HierarchyNode,
  type HierarchyTreeResponse,
} from "@/app/services/api";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

const projectSchema = z.object({
  project_name: z.string().min(1, "Project name is required"),
  project_type: z.string().min(1, "Project type is required"),
  description: z.string().optional(),
  district_id: z.string().min(1, "District is required"),
  assembly_id: z.string().min(1, "Assembly is required"),
  block_id: z.string().min(1, "Block is required"),
  panchayat_ward_id: z.string().min(1, "Panchayat is required"),
  polling_booth_id: z.string().optional(),
  village: z.string().optional(),
  location_address: z.string().optional(),
  budget: z.number().min(1, "Budget must be greater than 0"),
  allocated_amount: z
    .number()
    .min(1, "Allocated amount must be greater than 0"),
  start_date: z.string().optional(),
  expected_completion: z.string().optional(),
  actual_completion: z.string().optional(),
  progress_percentage: z.number().min(0).max(100).optional(),
  project_status: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

type ProjectFormData = z.infer<typeof projectSchema>;

const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {[...Array(5)].map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-8 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              </div>
              <div className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

const ProjectGridSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="border border-border-light">
          <CardContent className="p-4">
            <div className="space-y-3">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: index * 0.05,
                }}
                className="h-5 w-3/4 bg-slate-200 dark:bg-slate-700 rounded"
              />
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: index * 0.05 + 0.1,
                }}
                className="h-4 w-1/2 bg-slate-200 dark:bg-slate-700 rounded"
              />
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: index * 0.05 + 0.2,
                }}
                className="h-8 w-1/3 bg-slate-200 dark:bg-slate-700 rounded"
              />
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: index * 0.05 + 0.3,
                }}
                className="h-3 w-full bg-slate-200 dark:bg-slate-700 rounded"
              />
              <div className="flex gap-2">
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: index * 0.05 + 0.1 * i,
                    }}
                    className="h-12 w-12 bg-slate-200 dark:bg-slate-700 rounded"
                  />
                ))}
              </div>
              <div className="flex gap-2 pt-2 border-t border-border-light">
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: index * 0.05 + 0.1 * i,
                    }}
                    className="flex-1 h-7 bg-slate-200 dark:bg-slate-700 rounded"
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

const DialogBody = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`flex-1 overflow-y-auto px-6 py-6 space-y-5 ${className || ""}`}
  >
    {children}
  </div>
);

const formatCurrency = (amount: string | number | undefined) => {
  if (!amount || amount === "0" || amount === "NaN") return "₹0";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "₹0";

  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  } else if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} L`;
  } else if (num >= 1000) {
    return `₹${(num / 1000).toFixed(2)} K`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const formatCurrencyShort = (amount: string | number | undefined) => {
  if (!amount) return "₹0";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "₹0";
  if (num >= 1e7) return `₹${(num / 1e7).toFixed(1)}Cr`;
  if (num >= 1e5) return `₹${(num / 1e5).toFixed(1)}L`;
  if (num >= 1e3) return `₹${(num / 1e3).toFixed(1)}K`;
  return `₹${num}`;
};

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Approved: "bg-green-100 text-green-800 border-green-200",
    "In Progress": "bg-blue-100 text-blue-800 border-blue-200",
    Completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    "On Hold": "bg-yellow-100 text-yellow-800 border-yellow-200",
    Cancelled: "bg-red-100 text-red-800 border-red-200",
    Planning: "bg-gray-100 text-gray-800 border-gray-200",
  };
  return map[status] || "bg-gray-100 text-gray-800 border-gray-200";
};

const getProgressFromStatus = (status: string): number => {
  const map: Record<string, number> = {
    Completed: 100,
    "In Progress": 50,
    Approved: 10,
    "On Hold": 20,
    Cancelled: 0,
    Planning: 0,
  };
  return map[status] ?? 0;
}

import dynamic from "next/dynamic";

interface MapPickerProps {
  lat: number | null;
  lng: number | null;
  onLocationSelect: (lat: number, lng: number) => void;
  dialogOpen?: boolean;
}

const MapPicker = ({
  lat,
  lng,
  onLocationSelect,
  dialogOpen,
}: MapPickerProps) => {
  const [modules, setModules] = useState<{
    L: any;
    ReactLeaflet: any;
  } | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadModules = async () => {
      try {
        const [leaflet, reactLeaflet] = await Promise.all([
          import("leaflet"),
          import("react-leaflet"),
          import("leaflet/dist/leaflet.css"),
        ]);

        const L = leaflet.default;
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        });

        setModules({
          L: leaflet,
          ReactLeaflet: reactLeaflet,
        });
        setMapReady(true);
      } catch (err) {
        console.error("Leaflet load error:", err);
        toast.error("Map could not be loaded");
      }
    };
    loadModules();
  }, []);

  const position = useMemo(() => {
    if (lat && lng) return [lat, lng] as [number, number];
    return [28.7041, 77.1025] as [number, number];
  }, [lat, lng]);

  const [currentPos, setCurrentPos] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (lat && lng) {
      setCurrentPos([lat, lng]);
    }
  }, [lat, lng]);

  const ClickHandler = useMemo(() => {
    if (!modules) return null;
    const { useMapEvents } = modules.ReactLeaflet;
    const Handler = ({
      onClick,
    }: {
      onClick: (clickLat: number, clickLng: number) => void;
    }) => {
      useMapEvents({
        click(e: any) {
          onClick(e.latlng.lat, e.latlng.lng);
        },
      });
      return null;
    };
    return Handler;
  }, [modules]);

  const RecenterOnChange = useMemo(() => {
    if (!modules) return null;
    const { useMap } = modules.ReactLeaflet;
    const Recenter = ({ position: pos }: { position: [number, number] }) => {
      const map = useMap();
      useEffect(() => {
        if (pos) {
          map.setView(pos, map.getZoom());
        }
      }, [pos[0], pos[1]]);
      return null;
    };
    return Recenter;
  }, [modules]);

  if (!mapReady || !modules) {
    return (
      <div className="h-64 w-full rounded-md border border-border-light flex items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const { L, ReactLeaflet } = modules;
  const { MapContainer, TileLayer, Marker, Popup } = ReactLeaflet;

  return (
    <div
      ref={containerRef}
      className="h-64 w-full rounded-md overflow-hidden border border-border-light"
    >
      <MapContainer
        key={`map-${dialogOpen ? "open" : "closed"}`}
        center={currentPos || position}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
        whenReady={() => {}}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {RecenterOnChange && (
          <RecenterOnChange position={currentPos || position} />
        )}
        {ClickHandler && (
          <ClickHandler
            onClick={(clickLat, clickLng) => {
              setCurrentPos([clickLat, clickLng]);
              onLocationSelect(clickLat, clickLng);
            }}
          />
        )}

        <Marker
          position={currentPos || position}
          draggable={true}
          eventHandlers={{
            dragend: (e: L.LeafletEvent) => {
              const marker = e.target;
              const pos = marker.getLatLng();
              setCurrentPos([pos.lat, pos.lng]);
              onLocationSelect(pos.lat, pos.lng);
            },
          }}
        >
          <Popup>Selected Location</Popup>
        </Marker>
      </MapContainer>
      <div className="text-xs text-text-secondary mt-1 flex justify-between px-1">
        <span>
          Search above, click the map, or drag the pin to set the location
        </span>
        {currentPos && (
          <span>
            Lat: {currentPos[0].toFixed(6)}, Lng: {currentPos[1].toFixed(6)}
          </span>
        )}
      </div>
    </div>
  );
};

interface MinisterProfileProps {
  summary: DashboardSummary | null;
}

const MinisterProfile = ({ summary }: MinisterProfileProps) => {
  const totalAllocation = (summary as any)?.total_allocation || 0;
  const utilized = (summary as any)?.utilized_amount || 0;
  const totalProjects = (summary as any)?.total_projects || 0;
  const utilizationPercent = (summary as any)?.fund_utilization_percentage || 0;

  return (
    <Card
      className="border-0 shadow-card rounded-2xl overflow-hidden"
      style={{ backgroundColor: "#971d1d" }}
    >
      <CardContent className="p-5 text-white">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex items-start gap-4 flex-1">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                <User className="h-8 w-8 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold">Ram Vichar Netam</h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-white/80">
                <span>Minister of Agriculture</span>
                <span className="hidden sm:inline text-white/30">·</span>
                <span>MLA, Ramanujganj Assembly Constituency</span>
                <span className="hidden sm:inline text-white/30">·</span>
                <span>Balrampur District, Chhattisgarh</span>
              </div>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="col-span-2 lg:col-span-1 flex flex-col">
              <span className="text-sm text-white/70">Financial Year</span>
              <span className="text-lg font-bold">2025-26</span>
              <span className="text-xs text-white/60">
                2025-04-01 - 2026-03-31
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-white/70">MLA-LAD Allocation</span>
              <span className="text-lg font-bold">
                {formatCurrency(totalAllocation)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-white/70">Utilized</span>
              <span className="text-lg font-bold">
                {formatCurrency(utilized)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-white/70">Projects</span>
              <span className="text-lg font-bold">{totalProjects}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <span className="text-sm text-white/70">Overall Utilization</span>
            <div className="flex-1 max-w-xs">
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-700"
                  style={{ width: `${utilizationPercent}%` }}
                />
              </div>
            </div>
            <span className="text-lg font-bold text-white">
              {utilizationPercent}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const KpiCard = ({
  title,
  value,
  icon: Icon,
  subtitle,
}: {
  title: string;
  value: string | number;
  icon: any;
  subtitle?: string;
}) => {
  return (
    <Card className="border-0 shadow-card bg-white rounded-2xl flex-1 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-text-secondary">{title}</p>
            <p className="text-2xl font-bold text-text-primary tracking-tight">
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-text-secondary">{subtitle}</p>
            )}
          </div>
          <div className="rounded-full bg-primary/10 p-2.5 mt-1">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface ProjectFormProps {
  initialData?: MlaLadProject;
  onSubmit: (data: ProjectFormData) => void;
  onCancel: () => void;
  isLoading: boolean;
  categories: string[];
  hierarchyTree: HierarchyTreeResponse | null;
  dialogOpen: boolean;
}

const ProjectForm = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading,
  categories,
  hierarchyTree,
  dialogOpen,
}: ProjectFormProps) => {
  const [selectedCountryId, setSelectedCountryId] = useState<string>("");
  const [selectedStateId, setSelectedStateId] = useState<string>("");
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>("");
  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string>("");
  const [selectedBlockId, setSelectedBlockId] = useState<string>("");
  const [selectedPanchayatId, setSelectedPanchayatId] = useState<string>("");
  const [selectedPollingBoothId, setSelectedPollingBoothId] =
    useState<string>("");

  const [locationSearchQuery, setLocationSearchQuery] = useState("");
  const [locationSearchResults, setLocationSearchResults] = useState<any[]>([]);
  const [locationSearching, setLocationSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema) as any,
    defaultValues: {
      project_name: "",
      project_type: "",
      description: "",
      district_id: "",
      assembly_id: "",
      block_id: "",
      panchayat_ward_id: "",
      polling_booth_id: "",
      village: "",
      location_address: "",
      budget: 0,
      allocated_amount: 0,
      start_date: "",
      expected_completion: "",
      actual_completion: "",
      progress_percentage: 0,
      project_status: "Planning",
      latitude: 0,
      longitude: 0,
    },
  });

  const formData = watch();

  const { nodeMap, parentMap } = useMemo(() => {
    const nodeMap = new Map<string, HierarchyNode>();
    const parentMap = new Map<string, string>();

    const traverse = (nodes: HierarchyNode[], parentId: string | null) => {
      for (const node of nodes) {
        nodeMap.set(node.id, node);
        if (parentId) parentMap.set(node.id, parentId);
        if (node.states) traverse(node.states, node.id);
        if (node.pc_districts) traverse(node.pc_districts, node.id);
        if (node.assemblies) traverse(node.assemblies, node.id);
        if (node.blocks) traverse(node.blocks, node.id);
        if (node.panchayat_wards) traverse(node.panchayat_wards, node.id);
        if (node.polling_booths) {
          for (const pb of node.polling_booths) {
            nodeMap.set(pb.id, pb);
            parentMap.set(pb.id, node.id);
          }
        }
      }
    };

    traverse(hierarchyTree?.countries || [], null);
    return { nodeMap, parentMap };
  }, [hierarchyTree]);

  const getParentChain = useCallback(
    (id: string): string[] => {
      const chain: string[] = [];
      let current = id;
      while (current && parentMap.has(current)) {
        chain.unshift(current);
        current = parentMap.get(current) || "";
      }
      if (current && nodeMap.has(current)) {
        chain.unshift(current);
      }
      return chain;
    },
    [parentMap, nodeMap],
  );

  const resetLowerLevels = useCallback(
    (
      level:
        | "country"
        | "state"
        | "district"
        | "assembly"
        | "block"
        | "panchayat",
    ) => {
      switch (level) {
        case "country":
          setSelectedStateId("");
          setSelectedDistrictId("");
          setSelectedAssemblyId("");
          setSelectedBlockId("");
          setSelectedPanchayatId("");
          setValue("district_id", "");
          setValue("assembly_id", "");
          setValue("block_id", "");
          setValue("panchayat_ward_id", "");
          setValue("polling_booth_id", "");
          break;
        case "state":
          setSelectedDistrictId("");
          setSelectedAssemblyId("");
          setSelectedBlockId("");
          setSelectedPanchayatId("");
          setValue("district_id", "");
          setValue("assembly_id", "");
          setValue("block_id", "");
          setValue("panchayat_ward_id", "");
          setValue("polling_booth_id", "");
          break;
        case "district":
          setSelectedAssemblyId("");
          setSelectedBlockId("");
          setSelectedPanchayatId("");
          setValue("assembly_id", "");
          setValue("block_id", "");
          setValue("panchayat_ward_id", "");
          setValue("polling_booth_id", "");
          break;
        case "assembly":
          setSelectedBlockId("");
          setSelectedPanchayatId("");
          setValue("block_id", "");
          setValue("panchayat_ward_id", "");
          setValue("polling_booth_id", "");
          break;
        case "block":
          setSelectedPanchayatId("");
          setValue("panchayat_ward_id", "");
          setValue("polling_booth_id", "");
          break;
        case "panchayat":
          setValue("polling_booth_id", "");
          break;
      }
    },
    [setValue],
  );

  const countries = hierarchyTree?.countries || [];
  const states = useMemo(
    () => nodeMap.get(selectedCountryId)?.states || [],
    [nodeMap, selectedCountryId],
  );
  const districts = useMemo(
    () => nodeMap.get(selectedStateId)?.pc_districts || [],
    [nodeMap, selectedStateId],
  );
  const assemblies = useMemo(
    () => nodeMap.get(selectedDistrictId)?.assemblies || [],
    [nodeMap, selectedDistrictId],
  );
  const blocks = useMemo(
    () => nodeMap.get(selectedAssemblyId)?.blocks || [],
    [nodeMap, selectedAssemblyId],
  );
  const panchayats = useMemo(
    () => nodeMap.get(selectedBlockId)?.panchayat_wards || [],
    [nodeMap, selectedBlockId],
  );
  const pollingBooths = useMemo(
    () => nodeMap.get(selectedPanchayatId)?.polling_booths || [],
    [nodeMap, selectedPanchayatId],
  );

  useEffect(() => {
    if (!hierarchyTree || !initialData) return;

    const {
      district_id,
      assembly_id,
      block_id,
      panchayat_ward_id,
      polling_booth_id,
    } = initialData;

    if (district_id) {
      const chain = getParentChain(district_id);
      setSelectedCountryId(chain[0] || "");
      setSelectedStateId(chain[1] || "");
      setSelectedDistrictId(chain[2] || "");
    }
    if (assembly_id) {
      const parent = parentMap.get(assembly_id);
      if (parent) setSelectedDistrictId(parent);
      setSelectedAssemblyId(assembly_id);
    }
    if (block_id) {
      const parent = parentMap.get(block_id);
      if (parent) setSelectedAssemblyId(parent);
      setSelectedBlockId(block_id);
    }
    if (panchayat_ward_id) {
      const parent = parentMap.get(panchayat_ward_id);
      if (parent) setSelectedBlockId(parent);
      setSelectedPanchayatId(panchayat_ward_id);
    }
    if (polling_booth_id) {
      const parent = parentMap.get(polling_booth_id);
      if (parent) setSelectedPanchayatId(parent);
      setSelectedPollingBoothId(polling_booth_id);
    }
  }, [hierarchyTree, initialData, parentMap, getParentChain]);

  const reverseGeocode = useCallback(
    async (latVal: number, lngVal: number) => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latVal}&lon=${lngVal}&zoom=18&addressdetails=1`,
          { headers: { Accept: "application/json" } },
        );
        if (!res.ok) throw new Error("Reverse geocoding failed");
        const data = await res.json();
        const address = data?.display_name;
        if (address) {
          setValue("location_address", address);
        }
      } catch (err) {
        console.error("Reverse geocoding error:", err);
        toast.error(
          "Could not resolve address for this location. You can enter it manually.",
        );
      }
    },
    [setValue],
  );

  const searchLocation = useCallback(async (query: string) => {
    if (!query || query.trim().length < 3) return;
    setLocationSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
        { headers: { Accept: "application/json" } },
      );
      if (!res.ok) throw new Error("Location search failed");
      const data = await res.json();
      setLocationSearchResults(Array.isArray(data) ? data : []);
      setShowSearchResults(true);
      if (!Array.isArray(data) || data.length === 0) {
        toast.error("No matching locations found. Try a different search.");
      }
    } catch (err) {
      console.error("Location search error:", err);
      toast.error("Could not search for that location. Please try again.");
      setLocationSearchResults([]);
    } finally {
      setLocationSearching(false);
    }
  }, []);

  useEffect(() => {
    if (!locationSearchQuery || locationSearchQuery.trim().length < 3) {
      setLocationSearchResults([]);
      setShowSearchResults(false);
      return;
    }
    const timer = setTimeout(() => {
      searchLocation(locationSearchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [locationSearchQuery, searchLocation]);

  const handleSelectSearchResult = (result: any) => {
    const latVal = parseFloat(result.lat);
    const lngVal = parseFloat(result.lon);
    if (isNaN(latVal) || isNaN(lngVal)) return;
    setValue("latitude", latVal);
    setValue("longitude", lngVal);
    setValue("location_address", result.display_name || "");
    setLocationSearchQuery(result.display_name || "");
    setShowSearchResults(false);
    setLocationSearchResults([]);
  };

  const handleMapLocationSelect = (mapLat: number, mapLng: number) => {
    setValue("latitude", mapLat);
    setValue("longitude", mapLng);
    reverseGeocode(mapLat, mapLng);
  };

  const onFormSubmit = (data: ProjectFormData) => {
    onSubmit(data);
  };

  const safeCategories = Array.isArray(categories) ? categories : [];
  const finalCategories =
    safeCategories.length > 0
      ? safeCategories
      : [
          "Infrastructure",
          "Health",
          "Education",
          "Agriculture",
          "Irrigation",
          "Roads",
        ];

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* Section 1: Project Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <span className="w-1 h-6 bg-red-600 rounded-full"></span>
          Project Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label
              htmlFor="project_name"
              className="cursor-pointer font-medium"
            >
              Project Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="project_name"
              placeholder="Enter project name"
              className={errors.project_name ? "border-destructive" : ""}
              {...register("project_name")}
            />
            {errors.project_name && (
              <p className="text-xs text-destructive">
                {errors.project_name.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="project_type"
              className="cursor-pointer font-medium"
            >
              Project Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.project_type || ""}
              onValueChange={(val) => setValue("project_type", val ?? "")}
            >
              <SelectTrigger
                className={errors.project_type ? "border-destructive" : ""}
              >
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {finalCategories.map((cat) => (
                  <SelectItem key={cat} value={cat} className="cursor-pointer">
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.project_type && (
              <p className="text-xs text-destructive">
                {errors.project_type.message}
              </p>
            )}
          </div>
          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="description" className="cursor-pointer font-medium">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Enter description"
              rows={3}
              {...register("description")}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Location - 2 column layout */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <span className="w-1 h-6 bg-blue-600 rounded-full"></span>
          Location Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Country */}
          <div className="space-y-2">
            <Label className="cursor-pointer font-medium">Country</Label>
            <Select
              value={selectedCountryId}
              onValueChange={(val) => {
                setSelectedCountryId(val || "");
                resetLowerLevels("country");
              }}
            >
              <SelectTrigger>
                {selectedCountryId ? (
                  <SelectValue>
                    {nodeMap.get(selectedCountryId)?.name || ""}
                  </SelectValue>
                ) : (
                  <SelectValue placeholder="Select Country" />
                )}
              </SelectTrigger>
              <SelectContent>
                {countries.map((c) => (
                  <SelectItem
                    key={c.id}
                    value={c.id}
                    className="cursor-pointer"
                  >
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* State */}
          <div className="space-y-2">
            <Label className="cursor-pointer font-medium">State</Label>
            <Select
              value={selectedStateId}
              onValueChange={(val) => {
                setSelectedStateId(val || "");
                resetLowerLevels("state");
              }}
              disabled={!selectedCountryId}
            >
              <SelectTrigger>
                {selectedStateId ? (
                  <SelectValue>
                    {nodeMap.get(selectedStateId)?.name || ""}
                  </SelectValue>
                ) : (
                  <SelectValue placeholder="Select State" />
                )}
              </SelectTrigger>
              <SelectContent>
                {states.map((s) => (
                  <SelectItem
                    key={s.id}
                    value={s.id}
                    className="cursor-pointer"
                  >
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* PC District */}
          <div className="space-y-2">
            <Label className="cursor-pointer font-medium">
              PC District <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.district_id || ""}
              onValueChange={(val) => {
                setValue("district_id", val ?? "");
                setSelectedDistrictId(val || "");
                resetLowerLevels("district");
              }}
              disabled={!selectedStateId}
            >
              <SelectTrigger
                className={errors.district_id ? "border-destructive" : ""}
              >
                {formData.district_id ? (
                  <SelectValue>
                    {nodeMap.get(formData.district_id)?.name || ""}
                  </SelectValue>
                ) : (
                  <SelectValue placeholder="Select District" />
                )}
              </SelectTrigger>
              <SelectContent>
                {districts.map((d) => (
                  <SelectItem
                    key={d.id}
                    value={d.id}
                    className="cursor-pointer"
                  >
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.district_id && (
              <p className="text-xs text-destructive">
                {errors.district_id.message}
              </p>
            )}
          </div>

          {/* Assembly */}
          <div className="space-y-2">
            <Label className="cursor-pointer font-medium">
              Assembly <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.assembly_id || ""}
              onValueChange={(val) => {
                setValue("assembly_id", val ?? "");
                setSelectedAssemblyId(val || "");
                resetLowerLevels("assembly");
              }}
              disabled={!formData.district_id}
            >
              <SelectTrigger
                className={errors.assembly_id ? "border-destructive" : ""}
              >
                {formData.assembly_id ? (
                  <SelectValue>
                    {nodeMap.get(formData.assembly_id)?.name || ""}
                  </SelectValue>
                ) : (
                  <SelectValue placeholder="Select Assembly" />
                )}
              </SelectTrigger>
              <SelectContent>
                {assemblies.map((a) => (
                  <SelectItem
                    key={a.id}
                    value={a.id}
                    className="cursor-pointer"
                  >
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.assembly_id && (
              <p className="text-xs text-destructive">
                {errors.assembly_id.message}
              </p>
            )}
          </div>

          {/* Block */}
          <div className="space-y-2">
            <Label className="cursor-pointer font-medium">
              Block <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.block_id || ""}
              onValueChange={(val) => {
                setValue("block_id", val ?? "");
                setSelectedBlockId(val || "");
                resetLowerLevels("block");
              }}
              disabled={!formData.assembly_id}
            >
              <SelectTrigger
                className={errors.block_id ? "border-destructive" : ""}
              >
                {formData.block_id ? (
                  <SelectValue>
                    {nodeMap.get(formData.block_id)?.name || ""}
                  </SelectValue>
                ) : (
                  <SelectValue placeholder="Select Block" />
                )}
              </SelectTrigger>
              <SelectContent>
                {blocks.map((b) => (
                  <SelectItem
                    key={b.id}
                    value={b.id}
                    className="cursor-pointer"
                  >
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.block_id && (
              <p className="text-xs text-destructive">
                {errors.block_id.message}
              </p>
            )}
          </div>

          {/* Panchayat / Ward */}
          <div className="space-y-2">
            <Label className="cursor-pointer font-medium">
              Panchayat / Ward <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.panchayat_ward_id || ""}
              onValueChange={(val) => {
                setValue("panchayat_ward_id", val ?? "");
                setSelectedPanchayatId(val || "");
                resetLowerLevels("panchayat");
              }}
              disabled={!formData.block_id}
            >
              <SelectTrigger
                className={errors.panchayat_ward_id ? "border-destructive" : ""}
              >
                {formData.panchayat_ward_id ? (
                  <SelectValue>
                    {nodeMap.get(formData.panchayat_ward_id)?.name || ""}
                  </SelectValue>
                ) : (
                  <SelectValue placeholder="Select Panchayat" />
                )}
              </SelectTrigger>
              <SelectContent>
                {panchayats.map((p) => (
                  <SelectItem
                    key={p.id}
                    value={p.id}
                    className="cursor-pointer"
                  >
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.panchayat_ward_id && (
              <p className="text-xs text-destructive">
                {errors.panchayat_ward_id.message}
              </p>
            )}
          </div>

          {/* Polling Booth */}
          <div className="space-y-2">
            <Label className="cursor-pointer font-medium">Polling Booth</Label>
            <Select
              value={formData.polling_booth_id || ""}
              onValueChange={(val) => {
                setValue("polling_booth_id", val ?? "");
                setSelectedPollingBoothId(val || "");
              }}
              disabled={!formData.panchayat_ward_id}
            >
              <SelectTrigger>
                {formData.polling_booth_id ? (
                  <SelectValue>
                    {nodeMap.get(formData.polling_booth_id)?.name || ""}
                  </SelectValue>
                ) : (
                  <SelectValue placeholder="Select Polling Booth" />
                )}
              </SelectTrigger>
              <SelectContent>
                {pollingBooths.map((pb) => (
                  <SelectItem
                    key={pb.id}
                    value={pb.id}
                    className="cursor-pointer"
                  >
                    {pb.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Village */}
          <div className="space-y-2">
            <Label htmlFor="village" className="cursor-pointer font-medium">
              Village
            </Label>
            <Input
              id="village"
              placeholder="Enter village"
              {...register("village")}
            />
          </div>
        </div>
      </div>

      {/* Section 3: Location Map - Full width */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <span className="w-1 h-6 bg-green-600 rounded-full"></span>
          Location Map
        </h3>
        <div className="space-y-2 relative">
          <Label
            htmlFor="location_search"
            className="cursor-pointer font-medium"
          >
            Search Location
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="location_search"
              value={locationSearchQuery}
              onChange={(e) => setLocationSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  searchLocation(locationSearchQuery);
                }
              }}
              onFocus={() => {
                if (locationSearchResults.length > 0)
                  setShowSearchResults(true);
              }}
              placeholder="Search for a village, landmark, or address..."
              className="pl-9 pr-9"
            />
            {locationSearching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
          {showSearchResults && locationSearchResults.length > 0 && (
            <div className="absolute z-20 w-full mt-1 bg-white border border-border-light rounded-md shadow-lg max-h-56 overflow-y-auto">
              {locationSearchResults.map((result, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectSearchResult(result)}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 border-b border-border-light last:border-0 flex items-start gap-2 cursor-pointer"
                >
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                  <span className="line-clamp-2">{result.display_name}</span>
                </button>
              ))}
            </div>
          )}
          <p className="text-xs text-text-secondary">
            Pick a search result to drop the pin automatically, or click/drag
            directly on the map below.
          </p>
        </div>

        <MapPicker
          lat={formData.latitude ?? null}
          lng={formData.longitude ?? null}
          onLocationSelect={handleMapLocationSelect}
          dialogOpen={dialogOpen}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="latitude" className="cursor-pointer font-medium">
              Latitude
            </Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              placeholder="0.000000"
              {...register("latitude", { valueAsNumber: true })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="longitude" className="cursor-pointer font-medium">
              Longitude
            </Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              placeholder="0.000000"
              {...register("longitude", { valueAsNumber: true })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="location_address"
            className="cursor-pointer font-medium"
          >
            Location Address
          </Label>
          <Input
            id="location_address"
            placeholder="Auto-filled from map — you can edit if needed"
            {...register("location_address")}
          />
        </div>
      </div>

      {/* Section 4: Financial - 2 column */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <span className="w-1 h-6 bg-yellow-600 rounded-full"></span>
          Financial Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="budget" className="cursor-pointer font-medium">
              Budget (₹) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="budget"
              type="number"
              placeholder="Enter budget"
              className={errors.budget ? "border-destructive" : ""}
              {...register("budget", { valueAsNumber: true })}
            />
            {errors.budget && (
              <p className="text-xs text-destructive">
                {errors.budget.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="allocated_amount"
              className="cursor-pointer font-medium"
            >
              Allocated Amount (₹) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="allocated_amount"
              type="number"
              placeholder="Enter allocated amount"
              className={errors.allocated_amount ? "border-destructive" : ""}
              {...register("allocated_amount", { valueAsNumber: true })}
            />
            {errors.allocated_amount && (
              <p className="text-xs text-destructive">
                {errors.allocated_amount.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 5: Timeline - 2 column */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <span className="w-1 h-6 bg-purple-600 rounded-full"></span>
          Timeline
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="start_date" className="cursor-pointer font-medium">
              Start Date
            </Label>
            <Input id="start_date" type="date" {...register("start_date")} />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="expected_completion"
              className="cursor-pointer font-medium"
            >
              Expected Completion
            </Label>
            <Input
              id="expected_completion"
              type="date"
              {...register("expected_completion")}
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="actual_completion"
              className="cursor-pointer font-medium"
            >
              Actual Completion
            </Label>
            <Input
              id="actual_completion"
              type="date"
              {...register("actual_completion")}
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="progress_percentage"
              className="cursor-pointer font-medium"
            >
              Progress Percentage
            </Label>
            <Input
              id="progress_percentage"
              type="number"
              min="0"
              max="100"
              placeholder="0-100"
              {...register("progress_percentage", { valueAsNumber: true })}
            />
          </div>
          <div className="md:col-span-2 space-y-2">
            <Label
              htmlFor="project_status"
              className="cursor-pointer font-medium"
            >
              Project Status
            </Label>
            <Select
              value={formData.project_status || "Planning"}
              onValueChange={(val) => setValue("project_status", val ?? "")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Planning" className="cursor-pointer">
                  Planning
                </SelectItem>
                <SelectItem value="Approved" className="cursor-pointer">
                  Approved
                </SelectItem>
                <SelectItem value="In Progress" className="cursor-pointer">
                  In Progress
                </SelectItem>
                <SelectItem value="Completed" className="cursor-pointer">
                  Completed
                </SelectItem>
                <SelectItem value="On Hold" className="cursor-pointer">
                  On Hold
                </SelectItem>
                <SelectItem value="Cancelled" className="cursor-pointer">
                  Cancelled
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Section 6: Media */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <span className="w-1 h-6 bg-pink-600 rounded-full"></span>
          Media
        </h3>
        <div className="space-y-2">
          <Label htmlFor="project_image" className="cursor-pointer font-medium">
            Upload Project Image
          </Label>
          <Input
            id="project_image"
            type="file"
            accept="image/*"
            className="cursor-pointer"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-border-light">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 cursor-pointer h-11"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-1 gap-2 bg-red-600 hover:bg-red-700 cursor-pointer h-11"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {initialData ? "Update Project" : "Create Project"}
        </Button>
      </div>
    </form>
  );
};

const ProjectCard = ({
  project,
  onViewDetails,
  onEdit,
  onDelete,
}: {
  project: MlaLadProject;
  onViewDetails: (p: MlaLadProject) => void;
  onEdit: (p: MlaLadProject) => void;
  onDelete: (id: string) => void;
}) => {
  const progress =
    project.progress_percentage ??
    getProgressFromStatus(project.project_status);
  const isCompleted = progress === 100;
  const images = project.images || [];

  return (
    <Card className="border border-border-light hover:shadow-md transition-all duration-200 bg-white rounded-lg overflow-hidden">
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-text-primary truncate">
                  {project.project_name}
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  {project.project_type || "N/A"}
                </p>
              </div>
              <Badge
                className={`${getStatusColor(project.project_status)} border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap shrink-0`}
              >
                {project.project_status}
              </Badge>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <p className="text-[10px] text-text-secondary">Amount</p>
              <p className="text-lg font-bold text-text-primary">
                {formatCurrencyShort(project.allocated_amount ?? "")}
              </p>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <p className="text-[10px] text-text-secondary">Progress</p>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isCompleted ? "bg-emerald-500" : "bg-blue-500"}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-text-primary">
                    {progress}%
                  </span>
                </div>
              </div>
            </div>

            {images.length > 0 && (
              <div className="flex gap-1.5 mt-2 overflow-x-auto pb-1">
                {images.slice(0, 5).map((img, index) => (
                  <div
                    key={img.id || index}
                    className="w-12 h-12 rounded-md overflow-hidden border border-border-light flex-shrink-0 bg-gray-50"
                  >
                    <img
                      src={img.image_url}
                      alt={`${project.project_name} - ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                ))}
                {images.length > 5 && (
                  <div className="w-12 h-12 rounded-md bg-gray-100 border border-border-light flex items-center justify-center text-xs font-medium text-text-secondary flex-shrink-0">
                    +{images.length - 5}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-1.5 text-[10px] text-text-secondary mt-2">
              <Calendar className="h-3 w-3 text-muted-foreground" />
              <span>
                {formatDate(project.start_date ?? "")} —{" "}
                {formatDate(project.expected_completion ?? "")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-border-light">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1 text-xs h-7 cursor-pointer"
            onClick={() => onViewDetails(project)}
          >
            <Eye className="h-3 w-3" />
            View Details
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 text-xs h-7 px-2.5 cursor-pointer"
            onClick={() => onEdit(project)}
          >
            <Edit className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 text-xs h-7 px-2.5 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30 hover:border-destructive cursor-pointer"
            onClick={() => onDelete(project.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default function MlaLadPage() {
  const [projects, setProjects] = useState<MlaLadProject[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [hierarchyTree, setHierarchyTree] =
    useState<HierarchyTreeResponse | null>(null);
  const [totalProjects, setTotalProjects] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  const [filterCountryId, setFilterCountryId] = useState<string>("");
  const [filterStateId, setFilterStateId] = useState<string>("");
  const [filterDistrictId, setFilterDistrictId] = useState<string>("");
  const [filterAssemblyId, setFilterAssemblyId] = useState<string>("");
  const [filterBlockId, setFilterBlockId] = useState<string>("");
  const [filterPanchayatId, setFilterPanchayatId] = useState<string>("");
  const [filterPollingBoothId, setFilterPollingBoothId] = useState<string>("");

  const [filters, setFilters] = useState<MlaLadFilters>({
    search: "",
    project_status: "",
    project_type: "",
    district_id: "",
    assembly_id: "",
    block_id: "",
    panchayat_ward_id: "",
    polling_booth_id: "",
    village: "",
    from_budget: undefined,
    to_budget: undefined,
    from_date: "",
    to_date: "",
    min_progress: undefined,
    max_progress: undefined,
    sort_by: "created_at",
    order: "desc",
    skip: 0,
    limit: 20,
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<
    MlaLadProject | undefined
  >();
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

  const router = useRouter();

  const getClientId = useCallback(() => {
    if (typeof window === "undefined") return null;
    try {
      const userStr = localStorage.getItem("client_id");
      if (userStr) {
        return userStr;
      }
    } catch {
      return null;
    }
    return null;
  }, []);

  const countries = hierarchyTree?.countries || [];
  const filterStates = useMemo(
    () =>
      hierarchyTree?.countries.find((c) => c.id === filterCountryId)?.states ||
      [],
    [hierarchyTree, filterCountryId],
  );
  const filterDistricts = useMemo(
    () => filterStates.find((s) => s.id === filterStateId)?.pc_districts || [],
    [filterStates, filterStateId],
  );
  const filterAssemblies = useMemo(
    () =>
      filterDistricts.find((d) => d.id === filterDistrictId)?.assemblies || [],
    [filterDistricts, filterDistrictId],
  );
  const filterBlocks = useMemo(
    () => filterAssemblies.find((a) => a.id === filterAssemblyId)?.blocks || [],
    [filterAssemblies, filterAssemblyId],
  );
  const filterPanchayats = useMemo(
    () =>
      filterBlocks.find((b) => b.id === filterBlockId)?.panchayat_wards || [],
    [filterBlocks, filterBlockId],
  );
  const filterPollingBooths = useMemo(
    () =>
      filterPanchayats.find((p) => p.id === filterPanchayatId)
        ?.polling_booths || [],
    [filterPanchayats, filterPanchayatId],
  );

  const fetchSummary = useCallback(async () => {
    try {
      const data = await mlaladAPI.getDashboardSummary();
      setSummary(data);
      setError(null);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Summary error:", error);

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
      } else {
        setError("❌ Failed to load dashboard summary. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load dashboard summary.",
        });
      }
    }
  }, []);

  const fetchTotalProjectCount = useCallback(async () => {
    try {
      const response = await mlaladAPI.getProjects({
        limit: 1,
        skip: 0,
      });
      setTotalProjects(response.total);
    } catch (error) {
      console.error("Error fetching total project count:", error);
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await mlaladAPI.getProjects(filters);
      setProjects(response.data);
      setTotal(response.total);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Projects error:", error);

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
        setError("❌ Failed to load projects. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load projects. Please refresh.",
        });
      }

      setProjects([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchHierarchy = useCallback(async () => {
    try {
      const tree = await mlaladAPI.getHierarchyTree();
      setHierarchyTree(tree);
    } catch (error) {
      console.error("Hierarchy error:", error);
      toast.error("Failed to load location hierarchy");
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    if (summary && summary.projects_by_type) {
      const types = Object.keys(summary.projects_by_type);
      if (types.length > 0) {
        setCategories(types);
        return;
      }
    }
    setCategories([
      "Infrastructure",
      "Health",
      "Education",
      "Agriculture",
      "Irrigation",
      "Roads",
    ]);
  }, [summary]);

  useEffect(() => {
    fetchSummary();
    fetchHierarchy();
    fetchTotalProjectCount();
  }, [fetchSummary, fetchHierarchy, fetchTotalProjectCount]);

  useEffect(() => {
    if (summary) {
      fetchCategories();
    }
  }, [summary, fetchCategories]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchProjects();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchProjects]);

  const handleFormSubmit = async (data: ProjectFormData) => {
    setSubmitting(true);

    try {
      const clientId = getClientId();
      if (!clientId) {
        toast.error("Client ID not found. Please login again.");
        setSubmitting(false);
        return;
      }

      const formData = new FormData();

      Object.keys(data).forEach((key) => {
        const value = data[key as keyof ProjectFormData];
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, String(value));
        }
      });

      formData.append("client_id", clientId);

      if (selectedProject) {
        await mlaladAPI.updateProject(selectedProject.id, formData);
        toast.success("Updated Successfully", {
          description: `${data.project_name} has been updated.`,
        });
      } else {
        await mlaladAPI.createProject(formData);
        toast.success("Created Successfully", {
          description: `${data.project_name} has been added.`,
        });
      }

      await fetchProjects();
      await fetchSummary();
      await fetchTotalProjectCount();
      closeDialog();
    } catch (error: any) {
      console.error("Error saving project:", error);
      const errorMessage =
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to save project";
      toast.error("Operation Failed", {
        description: errorMessage,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;

    try {
      await mlaladAPI.deleteProject(projectToDelete);
      toast.success("Deleted Successfully", {
        description: "Project has been deleted.",
      });
      await fetchProjects();
      await fetchSummary();
      await fetchTotalProjectCount();
      setIsDeleteDialogOpen(false);
      setProjectToDelete(null);
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("Delete Failed", {
        description: "Could not delete project. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setSelectedProject(undefined);
    setIsDialogOpen(true);
  };

  const openEditDialog = (project: MlaLadProject) => {
    setSelectedProject(project);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedProject(undefined);
  };

  const openDeleteDialog = (id: string) => {
    setProjectToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      project_status: "",
      project_type: "",
      district_id: "",
      assembly_id: "",
      block_id: "",
      panchayat_ward_id: "",
      polling_booth_id: "",
      village: "",
      from_budget: undefined,
      to_budget: undefined,
      from_date: "",
      to_date: "",
      min_progress: undefined,
      max_progress: undefined,
      sort_by: "created_at",
      order: "desc",
      skip: 0,
      limit: 20,
    });
    setFilterCountryId("");
    setFilterStateId("");
    setFilterDistrictId("");
    setFilterAssemblyId("");
    setFilterBlockId("");
    setFilterPanchayatId("");
    setFilterPollingBoothId("");
    setPage(1);
  };

  const handleFilterChange = (key: keyof MlaLadFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value, skip: 0 }));
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    setFilters((prev) => ({ ...prev, skip: (newPage - 1) * limit }));
  };

  const totalPages = Math.ceil(total / limit);
  const activeFilters =
    filters.search ||
    filters.project_status ||
    filters.project_type ||
    filters.district_id ||
    filters.assembly_id ||
    filters.block_id ||
    filters.panchayat_ward_id ||
    filters.polling_booth_id ||
    filters.village;

  if (loading && projects.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="container mx-auto p-6 space-y-6 max-w-7xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="h-8 w-64 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-4 w-96 bg-slate-200 dark:bg-slate-700 rounded mt-2 animate-pulse" />
          </div>
          <div className="h-10 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
        </div>

        <Card
          className="border-0 shadow-card rounded-2xl overflow-hidden"
          style={{ backgroundColor: "#971d1d" }}
        >
          <CardContent className="p-5">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-16 h-16 rounded-full bg-white/20 animate-pulse" />
                <div className="space-y-2 flex-1">
                  <div className="h-6 w-48 bg-white/20 rounded animate-pulse" />
                  <div className="h-4 w-72 bg-white/20 rounded animate-pulse" />
                </div>
              </div>
              <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-4 w-20 bg-white/20 rounded animate-pulse" />
                    <div className="h-6 w-24 bg-white/20 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <StatsSkeleton />
        <div className="h-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
        <ProjectGridSkeleton count={6} />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="container mx-auto p-6 space-y-6 max-w-7xl"
    >
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            MLA-LAD Fund Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Agriculture Minister · MLA Local Area Development Fund Utilization ·
            Ramanujganj · FY 2025-26
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={openCreateDialog}
            className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Project
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              fetchProjects();
              fetchSummary();
              fetchTotalProjectCount();
            }}
            className="h-10 cursor-pointer"
            disabled={loading}
          >
            <RefreshCw
              className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
            />
            Refresh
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
              onClick={() => fetchProjects()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== MINISTER PROFILE ===== */}
      <MinisterProfile summary={summary} />

      {/* ===== KPI CARDS ===== */}
      {loading ? (
        <StatsSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
          >
            <KpiCard
              title="Allocation"
              value={formatCurrency((summary as any)?.total_allocation)}
              icon={IndianRupee}
              subtitle="₹4 Cr Annual MLA Fund"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <KpiCard
              title="Approved"
              value={formatCurrency((summary as any)?.approved_amount)}
              icon={CheckCircle}
              subtitle={`${summary?.approved || 0} projects`}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
          >
            <KpiCard
              title="Utilized"
              value={formatCurrency((summary as any)?.utilized_amount)}
              icon={CheckCircle2}
              subtitle={`${(summary as any)?.fund_utilization_percentage || 0}% used`}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <KpiCard
              title="Pending"
              value={formatCurrency((summary as any)?.pending_amount)}
              icon={Wallet}
              subtitle="Awaiting utilization"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.25 }}
          >
            <KpiCard
              title="Savings"
              value={formatCurrency((summary as any)?.savings_amount)}
              icon={CheckCircle2}
              subtitle="Unused funds"
            />
          </motion.div>
        </div>
      )}

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="space-y-4">
            {/* Row 1: Search and quick filters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search projects by name, location, or code..."
                  value={filters.search || ""}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
              <Select
                value={filters.project_status || ""}
                onValueChange={(val) =>
                  handleFilterChange("project_status", val === "" ? "" : val)
                }
              >
                <SelectTrigger className="w-44 h-9 cursor-pointer">
                  <SelectValue placeholder="Project Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" className="cursor-pointer">
                    All Statuses
                  </SelectItem>
                  <SelectItem value="Planning" className="cursor-pointer">
                    Planning
                  </SelectItem>
                  <SelectItem value="Approved" className="cursor-pointer">
                    Approved
                  </SelectItem>
                  <SelectItem value="In Progress" className="cursor-pointer">
                    In Progress
                  </SelectItem>
                  <SelectItem value="Completed" className="cursor-pointer">
                    Completed
                  </SelectItem>
                  <SelectItem value="On Hold" className="cursor-pointer">
                    On Hold
                  </SelectItem>
                  <SelectItem value="Cancelled" className="cursor-pointer">
                    Cancelled
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={filters.project_type || ""}
                onValueChange={(val) =>
                  handleFilterChange("project_type", val === "" ? "" : val)
                }
              >
                <SelectTrigger className="w-44 h-9 cursor-pointer">
                  <SelectValue placeholder="Project Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" className="cursor-pointer">
                    All Types
                  </SelectItem>
                  {categories.map((cat) => (
                    <SelectItem
                      key={cat}
                      value={cat}
                      className="cursor-pointer"
                    >
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(activeFilters ||
                filterCountryId ||
                filterStateId ||
                filterDistrictId ||
                filterAssemblyId ||
                filterBlockId ||
                filterPanchayatId ||
                filterPollingBoothId) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-9 cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="h-4 w-4 mr-2" />
                  Reset Filters
                </Button>
              )}
            </div>

            {/* Row 2: Location filters - Clean like Image 2 */}
            <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-border-light">
              {/* Country */}
              <div className="w-44">
                <Label className="text-xs font-medium text-text-secondary cursor-pointer">
                  Country
                </Label>
                <Select
                  value={filterCountryId || ""}
                  onValueChange={(val) => {
                    setFilterCountryId(val ?? "");
                    setFilterStateId("");
                    setFilterDistrictId("");
                    setFilterAssemblyId("");
                    setFilterBlockId("");
                    setFilterPanchayatId("");
                    setFilterPollingBoothId("");
                    handleFilterChange("district_id", "");
                    handleFilterChange("assembly_id", "");
                    handleFilterChange("block_id", "");
                    handleFilterChange("panchayat_ward_id", "");
                    handleFilterChange("polling_booth_id", "");
                  }}
                >
                  <SelectTrigger className="h-9 cursor-pointer">
                    <SelectValue placeholder="All Countries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="" className="cursor-pointer">
                      All Countries
                    </SelectItem>
                    {countries.map((c) => (
                      <SelectItem
                        key={c.id}
                        value={c.id}
                        className="cursor-pointer"
                      >
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* State */}
              <div className="w-44">
                <Label className="text-xs font-medium text-text-secondary cursor-pointer">
                  State
                </Label>
                <Select
                  value={filterStateId || ""}
                  onValueChange={(val) => {
                    setFilterStateId(val ?? "");
                    setFilterDistrictId("");
                    setFilterAssemblyId("");
                    setFilterBlockId("");
                    setFilterPanchayatId("");
                    setFilterPollingBoothId("");
                    handleFilterChange("district_id", "");
                    handleFilterChange("assembly_id", "");
                    handleFilterChange("block_id", "");
                    handleFilterChange("panchayat_ward_id", "");
                    handleFilterChange("polling_booth_id", "");
                  }}
                  disabled={!filterCountryId}
                >
                  <SelectTrigger className="h-9 cursor-pointer">
                    <SelectValue
                      placeholder={
                        filterCountryId ? "All States" : "Select Country First"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="" className="cursor-pointer">
                      All States
                    </SelectItem>
                    {filterStates.map((s) => (
                      <SelectItem
                        key={s.id}
                        value={s.id}
                        className="cursor-pointer"
                      >
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* District */}
              <div className="w-44">
                <Label className="text-xs font-medium text-text-secondary cursor-pointer">
                  District
                </Label>
                <Select
                  value={filterDistrictId || ""}
                  onValueChange={(val) => {
                    setFilterDistrictId(val ?? "");
                    setFilterAssemblyId("");
                    setFilterBlockId("");
                    setFilterPanchayatId("");
                    setFilterPollingBoothId("");
                    handleFilterChange("district_id", val);
                    handleFilterChange("assembly_id", "");
                    handleFilterChange("block_id", "");
                    handleFilterChange("panchayat_ward_id", "");
                    handleFilterChange("polling_booth_id", "");
                  }}
                  disabled={!filterStateId}
                >
                  <SelectTrigger className="h-9 cursor-pointer">
                    <SelectValue
                      placeholder={
                        filterStateId ? "All Districts" : "Select State First"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="" className="cursor-pointer">
                      All Districts
                    </SelectItem>
                    {filterDistricts.map((d) => (
                      <SelectItem
                        key={d.id}
                        value={d.id}
                        className="cursor-pointer"
                      >
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Assembly */}
              <div className="w-44">
                <Label className="text-xs font-medium text-text-secondary cursor-pointer">
                  Assembly
                </Label>
                <Select
                  value={filterAssemblyId || ""}
                  onValueChange={(val) => {
                    setFilterAssemblyId(val ?? "");
                    setFilterBlockId("");
                    setFilterPanchayatId("");
                    setFilterPollingBoothId("");
                    handleFilterChange("assembly_id", val);
                    handleFilterChange("block_id", "");
                    handleFilterChange("panchayat_ward_id", "");
                    handleFilterChange("polling_booth_id", "");
                  }}
                  disabled={!filterDistrictId}
                >
                  <SelectTrigger className="h-9 cursor-pointer">
                    <SelectValue
                      placeholder={
                        filterDistrictId
                          ? "All Assemblies"
                          : "Select District First"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="" className="cursor-pointer">
                      All Assemblies
                    </SelectItem>
                    {filterAssemblies.map((a) => (
                      <SelectItem
                        key={a.id}
                        value={a.id}
                        className="cursor-pointer"
                      >
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Block */}
              <div className="w-44">
                <Label className="text-xs font-medium text-text-secondary cursor-pointer">
                  Block
                </Label>
                <Select
                  value={filterBlockId || ""}
                  onValueChange={(val) => {
                    setFilterBlockId(val ?? "");
                    setFilterPanchayatId("");
                    setFilterPollingBoothId("");
                    handleFilterChange("block_id", val);
                    handleFilterChange("panchayat_ward_id", "");
                    handleFilterChange("polling_booth_id", "");
                  }}
                  disabled={!filterAssemblyId}
                >
                  <SelectTrigger className="h-9 cursor-pointer">
                    <SelectValue
                      placeholder={
                        filterAssemblyId
                          ? "All Blocks"
                          : "Select Assembly First"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="" className="cursor-pointer">
                      All Blocks
                    </SelectItem>
                    {filterBlocks.map((b) => (
                      <SelectItem
                        key={b.id}
                        value={b.id}
                        className="cursor-pointer"
                      >
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Panchayat */}
              <div className="w-44">
                <Label className="text-xs font-medium text-text-secondary cursor-pointer">
                  Panchayat
                </Label>
                <Select
                  value={filterPanchayatId || ""}
                  onValueChange={(val) => {
                    setFilterPanchayatId(val ?? "");
                    setFilterPollingBoothId("");
                    handleFilterChange("panchayat_ward_id", val);
                    handleFilterChange("polling_booth_id", "");
                  }}
                  disabled={!filterBlockId}
                >
                  <SelectTrigger className="h-9 cursor-pointer">
                    <SelectValue
                      placeholder={
                        filterBlockId ? "All Panchayats" : "Select Block First"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="" className="cursor-pointer">
                      All Panchayats
                    </SelectItem>
                    {filterPanchayats.map((p) => (
                      <SelectItem
                        key={p.id}
                        value={p.id}
                        className="cursor-pointer"
                      >
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Polling Booth */}
              <div className="w-44">
                <Label className="text-xs font-medium text-text-secondary cursor-pointer">
                  Polling Booth
                </Label>
                <Select
                  value={filterPollingBoothId || ""}
                  onValueChange={(val) => {
                    setFilterPollingBoothId(val ?? "");
                    handleFilterChange("polling_booth_id", val);
                  }}
                  disabled={!filterPanchayatId}
                >
                  <SelectTrigger className="h-9 cursor-pointer">
                    <SelectValue
                      placeholder={
                        filterPanchayatId
                          ? "All Booths"
                          : "Select Panchayat First"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="" className="cursor-pointer">
                      All Booths
                    </SelectItem>
                    {filterPollingBooths.map((pb) => (
                      <SelectItem
                        key={pb.id}
                        value={pb.id}
                        className="cursor-pointer"
                      >
                        {pb.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== SHOWING COUNT ===== */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-text-secondary">
          Showing {projects.length} of {total} projects
          {activeFilters && " (filtered)"}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1 cursor-pointer">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" className="gap-1 cursor-pointer">
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      {/* ===== PROJECT GRID ===== */}
      {loading ? (
        <ProjectGridSkeleton count={6} />
      ) : projects.length === 0 ? (
        <Card className="border-2 border-dashed border-border-light rounded-2xl">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FolderOpen className="h-16 w-16 text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-semibold text-text-primary mb-2">
              No MLA-LAD Projects Found
            </h3>
            <p className="text-text-secondary mb-6">
              {activeFilters
                ? "Try adjusting your filters"
                : "Get started by creating your first project"}
            </p>
            {activeFilters ? (
              <Button
                variant="outline"
                onClick={clearFilters}
                className="cursor-pointer"
              >
                Clear Filters
              </Button>
            ) : (
              <Button
                onClick={openCreateDialog}
                className="gap-2 bg-red-600 hover:bg-red-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Create First Project
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
              >
                <ProjectCard
                  project={project}
                  onViewDetails={() =>
                    router.push(`/election/mla-fund/${project.id}`)
                  }
                  onEdit={openEditDialog}
                  onDelete={openDeleteDialog}
                />
              </motion.div>
            ))}
          </div>

          {/* ===== PAGINATION ===== */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-border-light">
              <p className="text-sm text-text-secondary">
                Showing {(page - 1) * limit + 1} –{" "}
                {Math.min(page * limit, total)} of {total} projects
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="flex items-center px-3 text-sm">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handlePageChange(Math.min(totalPages, page + 1))
                  }
                  disabled={page === totalPages}
                  className="cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ===== CREATE/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-6xl w-full max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-border-light bg-slate-50 dark:bg-slate-900/50">
            <DialogTitle className="text-2xl font-bold">
              {selectedProject ? "Edit Project" : "Create MLA-LAD Project"}
            </DialogTitle>
            <DialogDescription>
              {selectedProject
                ? "Update the project details below."
                : "Fill in the details to create a new MLA-LAD project."}
            </DialogDescription>
          </DialogHeader>
          <div className="px-8 py-6">
            <ProjectForm
              initialData={selectedProject}
              onSubmit={handleFormSubmit}
              onCancel={closeDialog}
              isLoading={submitting}
              categories={categories}
              hierarchyTree={hierarchyTree}
              dialogOpen={isDialogOpen}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Project?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the
              project and all associated data.
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This action cannot be undone.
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
    </motion.div>
  );
}
