"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMapEvents } from "react-leaflet";
import dynamic from "next/dynamic";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  TrendingUp,
  Building2,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
  Upload,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Crosshair,
  Users,
  Briefcase,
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
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  developmentProjectsAPI,
  flatHierarchyAPI,
  apiClient,
  clientsAPI,
} from "@/app/services/api";
import type {
  DevelopmentProject,
  ProjectStats,
  FlatHierarchyItem,
} from "@/app/services/api";

// Import Leaflet CSS
import "leaflet/dist/leaflet.css";

// Dynamically import Leaflet components
const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
    ),
  },
);

const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false },
);

const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false },
);

const Popup = dynamic(() => import("react-leaflet").then((mod) => mod.Popup), {
  ssr: false,
});

// ============================================================
// TYPES
// ============================================================

interface Client {
  id: string;
  client_code: string;
  client_name: string;
  party?: string;
  email: string;
  phone?: string;
  is_mp: boolean;
  is_mla: boolean;
  is_minister: boolean;
  is_party_president: boolean;
  constituency?: string;
  state?: string;
  district?: string;
  is_active: boolean;
}

interface ClientRoleResponse {
  client_id: string;
  client_name: string;
  client_code: string;
  is_mp: boolean;
  is_mla: boolean;
  is_minister: boolean;
  is_party_president: boolean;
  constituency?: string;
  party?: string;
  state?: string;
  district?: string;
  role: "MLA" | "MP" | "MLA_MINISTER" | "MP_MINISTER" | "PRESIDENT" | "OTHER";
  tabs: string[];
  hierarchy_levels: string[];
  available_project_types?: string[];
  default_project_type?: string;
}

// ============================================================
// CLIENT ROLE API
// ============================================================

const clientRoleAPI = {
  getMyRole: async (): Promise<ClientRoleResponse> => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("No authentication token found. Please log in.");
      }
      const response = await apiClient.get("/api/client-role/me");
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem("access_token");
        window.location.href = "/login";
        throw new Error("Session expired. Please log in again.");
      }
      throw error;
    }
  },

  getClientRole: async (clientId: string): Promise<ClientRoleResponse> => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("No authentication token found. Please log in.");
      }
      const response = await apiClient.get(`/api/client-role/${clientId}`);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching client role:", error);
      throw error;
    }
  },
};

// ============================================================
// PROJECT TYPE HELPERS
// ============================================================

const getProjectTypesForRole = (role: string): string[] => {
  const roleProjectTypes: Record<string, string[]> = {
    MLA: ["Assembly Project"],
    MLA_MINISTER: ["State Project", "Assembly Project"],
    MP: ["Parliament Project"],
    MP_MINISTER: ["Country Project", "Parliament Project"],
    PRESIDENT: ["Party Project"],
    OTHER: ["General Project"],
  };
  return roleProjectTypes[role] || ["General Project"];
};

const getDefaultProjectTypeForRole = (role: string): string => {
  const roleDefault: Record<string, string> = {
    MLA: "Assembly Project",
    MLA_MINISTER: "Assembly Project",
    MP: "Parliament Project",
    MP_MINISTER: "Parliament Project",
    PRESIDENT: "Party Project",
    OTHER: "General Project",
  };
  return roleDefault[role] || "General Project";
};

// ============================================================
// PROJECT CATEGORIES
// ============================================================

const PROJECT_CATEGORIES = [
  "Infrastructure",
  "Water Supply",
  "Health",
  "Education",
  "Road Construction",
  "Housing",
  "Sanitation",
  "Others",
];

// ============================================================
// TAB <-> PROJECT TYPE MAPPING
// ============================================================
const TAB_TO_PROJECT_TYPES: Record<string, string[]> = {
  "All Projects": [],
  "State Projects": ["State Project"],
  "Assembly Projects": ["Assembly Project"],
  "Parliament Projects": ["Parliament Project"],
  "Country Projects": ["Country Project"],
  "Party Projects": ["Party Project"],
  "General Projects": ["General Project"],
};

// ============================================================
// COMPONENTS
// ============================================================

// Status badge component
const StatusBadge = ({ status }: { status?: string }) => {
  const statusMap: Record<string, { label: string; className: string }> = {
    Planning: {
      label: "Planning",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    },
    "In Progress": {
      label: "In Progress",
      className:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    },
    Completed: {
      label: "Completed",
      className:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    },
    Delayed: {
      label: "Delayed",
      className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    },
    "On Hold": {
      label: "On Hold",
      className:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    },
    Cancelled: {
      label: "Cancelled",
      className:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    },
  };

  const statusInfo = statusMap[status || "Planning"] || statusMap.Planning;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}
    >
      {statusInfo.label}
    </span>
  );
};

// Fund Source Badge
const FundSourceBadge = ({ source }: { source?: string }) => {
  const sourceMap: Record<string, { label: string; className: string }> = {
    "MLA-LAD": {
      label: "MLA-LAD",
      className:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    },
    "MP-LAD": {
      label: "MP-LAD",
      className:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
    },
    General: {
      label: "General",
      className:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    },
    State: {
      label: "State",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    },
    Central: {
      label: "Central",
      className:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    },
    Other: {
      label: "Other",
      className:
        "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    },
  };

  const sourceInfo = sourceMap[source || "General"] || sourceMap.General;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${sourceInfo.className}`}
    >
      {sourceInfo.label}
    </span>
  );
};

// Role Badge
const RoleBadge = ({ role }: { role?: string }) => {
  const roleMap: Record<
    string,
    { label: string; className: string; icon: any }
  > = {
    MLA: {
      label: "MLA",
      className:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      icon: Users,
    },
    MP: {
      label: "MP",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      icon: Users,
    },
    MLA_MINISTER: {
      label: "MLA + Minister",
      className:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      icon: Briefcase,
    },
    MP_MINISTER: {
      label: "MP + Minister",
      className:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
      icon: Briefcase,
    },
    PRESIDENT: {
      label: "Party President",
      className:
        "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
      icon: Users,
    },
    OTHER: {
      label: "Other",
      className:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
      icon: Users,
    },
  };

  const roleInfo = roleMap[role || "OTHER"] || roleMap.OTHER;
  const Icon = roleInfo.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${roleInfo.className}`}
    >
      <Icon className="h-3 w-3" />
      {roleInfo.label}
    </span>
  );
};

// Progress Bar component
const ProgressBar = ({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) => {
  const percentage = Math.min(Math.max(value || 0, 0), 100);
  const color =
    percentage >= 80
      ? "bg-green-500"
      : percentage >= 50
        ? "bg-yellow-500"
        : percentage >= 30
          ? "bg-orange-500"
          : "bg-red-500";

  return (
    <div
      className={`w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden ${className}`}
    >
      <div
        className={`h-full ${color} rounded-full transition-all duration-500 ease-in-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

// Image upload component for the form
interface ImageItem {
  id: string;
  image_url: string;
  caption: string;
  is_primary: boolean;
  file: File;
}

const ImageUploadSection = ({
  images,
  onAddImage,
  onRemoveImage,
  onSetPrimary,
  onUpdateCaption,
}: {
  images: ImageItem[];
  onAddImage: (image: ImageItem) => void;
  onRemoveImage: (id: string) => void;
  onSetPrimary: (id: string) => void;
  onUpdateCaption: (id: string, caption: string) => void;
}) => {
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        onAddImage({
          id: `img_${Date.now()}_${i}`,
          image_url: imageUrl,
          caption: file.name,
          is_primary: images.length === 0 && i === 0,
          file: file,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Project Images</Label>
        <div className="relative">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <Button variant="outline" size="sm" type="button">
            <Upload className="h-4 w-4 mr-2" />
            Add Images
          </Button>
        </div>
      </div>

      {images.length === 0 ? (
        <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-8 text-center">
          <ImageIcon className="h-12 w-12 text-slate-400 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No images added</p>
          <p className="text-xs text-slate-400 mt-1">
            Click "Add Images" to upload
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((image) => (
            <div
              key={image.id}
              className={`relative group border rounded-lg overflow-hidden ${
                image.is_primary
                  ? "ring-2 ring-blue-500 border-blue-500"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <img
                src={image.image_url}
                alt={image.caption || "Project image"}
                className="w-full h-32 object-cover"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-white hover:text-white hover:bg-white/20"
                  onClick={() => onSetPrimary(image.id)}
                  title="Set as primary"
                >
                  <CheckCircle className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/20"
                  onClick={() => onRemoveImage(image.id)}
                  title="Remove image"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {image.is_primary && (
                <div className="absolute top-2 left-2">
                  <Badge className="bg-blue-500 text-white text-xs">
                    Primary
                  </Badge>
                </div>
              )}
              <div className="p-2">
                <Input
                  value={image.caption}
                  onChange={(e) => onUpdateCaption(image.id, e.target.value)}
                  placeholder="Add caption..."
                  className="h-7 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// MapClickHandler component for handling map clicks
const MapClickHandler = ({ onMapClick }: { onMapClick: (e: any) => void }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e);
    },
  });
  return null;
};

// Location Picker Component with Map
interface LocationPickerProps {
  latitude: number | undefined;
  longitude: number | undefined;
  onLocationChange: (lat: number, lng: number) => void;
}

const LocationPicker = ({
  latitude,
  longitude,
  onLocationChange,
}: LocationPickerProps) => {
  const [isMapReady, setIsMapReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [currentLat, setCurrentLat] = useState(latitude || 12.9716);
  const [currentLng, setCurrentLng] = useState(longitude || 77.5946);
  const [tempLat, setTempLat] = useState(latitude || 12.9716);
  const [tempLng, setTempLng] = useState(longitude || 77.5946);

  useEffect(() => {
    const initLeaflet = async () => {
      try {
        const L = await import("leaflet");
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
          iconUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
          shadowUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        });
        setIsMapReady(true);
      } catch (error) {
        console.error("Error initializing Leaflet:", error);
      }
    };
    initLeaflet();
  }, []);

  useEffect(() => {
    if (latitude !== undefined && longitude !== undefined) {
      setCurrentLat(latitude);
      setCurrentLng(longitude);
      setTempLat(latitude);
      setTempLng(longitude);
    }
  }, [latitude, longitude]);

  const handleMapClick = (e: any) => {
    const { lat, lng } = e.latlng;
    setCurrentLat(lat);
    setCurrentLng(lng);
    setTempLat(lat);
    setTempLng(lng);
    onLocationChange(lat, lng);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`,
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        setCurrentLat(lat);
        setCurrentLng(lng);
        setTempLat(lat);
        setTempLng(lng);
        onLocationChange(lat, lng);
      } else {
        alert("Location not found. Please try a different search term.");
      }
    } catch (error) {
      console.error("Error searching location:", error);
      alert("Error searching location. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCurrentLat(lat);
        setCurrentLng(lng);
        setTempLat(lat);
        setTempLng(lng);
        onLocationChange(lat, lng);
      },
      (error) => {
        console.error("Error getting location:", error);
        alert(
          "Unable to get your location. Please check your browser permissions.",
        );
      },
    );
  };

  const handleApplyCoordinates = () => {
    onLocationChange(tempLat, tempLng);
    setCurrentLat(tempLat);
    setCurrentLng(tempLng);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="flex-1 flex gap-2">
          <Input
            placeholder="Search for a location (e.g., New Delhi, India)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1"
          />
          <Button
            variant="outline"
            onClick={handleSearch}
            disabled={searching}
            size="sm"
          >
            {searching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="outline"
            onClick={handleUseCurrentLocation}
            size="sm"
            title="Use my current location"
          >
            <Crosshair className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="h-[300px] w-full rounded-md overflow-hidden border border-slate-200 dark:border-slate-700">
        {isMapReady ? (
          <MapContainer
            center={[currentLat, currentLng]}
            zoom={13}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapClickHandler onMapClick={handleMapClick} />
            <Marker
              position={[currentLat, currentLng]}
              draggable={true}
              eventHandlers={{
                dragend: (e) => {
                  const marker = e.target;
                  const position = marker.getLatLng();
                  setCurrentLat(position.lat);
                  setCurrentLng(position.lng);
                  setTempLat(position.lat);
                  setTempLng(position.lng);
                  onLocationChange(position.lat, position.lng);
                },
              }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-medium">Selected Location</p>
                  <p className="text-slate-600">Lat: {currentLat.toFixed(6)}</p>
                  <p className="text-slate-600">Lng: {currentLng.toFixed(6)}</p>
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        ) : (
          <div className="h-full w-full bg-slate-100 dark:bg-slate-800 animate-pulse flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">Latitude</Label>
          <Input
            type="number"
            step="any"
            value={tempLat}
            onChange={(e) => setTempLat(parseFloat(e.target.value) || 0)}
            className="font-mono"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">Longitude</Label>
          <Input
            type="number"
            step="any"
            value={tempLng}
            onChange={(e) => setTempLng(parseFloat(e.target.value) || 0)}
            className="font-mono"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button variant="default" size="sm" onClick={handleApplyCoordinates}>
          <MapPin className="h-4 w-4 mr-2" />
          Apply Coordinates
        </Button>
      </div>

      <p className="text-xs text-slate-400">
        Click on the map to select a location, drag the marker to adjust, or
        search for a place.
      </p>
    </div>
  );
};

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function DevelopmentProjectsPage() {
  const router = useRouter();

  // ============================================================
  // USER TYPE STATE
  // ============================================================
  const [userType, setUserType] = useState<string>("");
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);

  // ============================================================
  // CLIENT ROLE STATE
  // ============================================================
  const [clientRole, setClientRole] = useState<ClientRoleResponse | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [loadingClients, setLoadingClients] = useState(false);
  const [selectedClientRole, setSelectedClientRole] = useState<ClientRoleResponse | null>(null);
  const [loadingClientRole, setLoadingClientRole] = useState(false);

  // ============================================================
  // PROJECTS STATE
  // ============================================================
  const [projects, setProjects] = useState<DevelopmentProject[]>([]);
  const [stats, setStats] = useState<ProjectStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Active tab based on role
  const [activeTab, setActiveTab] = useState<string>("");

  // ============================================================
  // PROJECT TYPE STATE - DYNAMIC BASED ON ROLE
  // ============================================================
  const [availableProjectTypes, setAvailableProjectTypes] = useState<string[]>([
    "General Project",
  ]);
  const [selectedProjectType, setSelectedProjectType] =
    useState<string>("General Project");

  // ============================================================
  // FILTERS STATE
  // ============================================================
  const [filters, setFilters] = useState({
    district_id: "",
    assembly_id: "",
    block_id: "",
    panchayat_ward_id: "",
    polling_booth_id: "",
    status: "",
    project_type: "",
    project_category: "",
    fund_source: "",
    state_id: "",
    country_id: "",
  });

  const [hierarchyData, setHierarchyData] = useState<{
    countries: FlatHierarchyItem[];
    states: FlatHierarchyItem[];
    districts: FlatHierarchyItem[];
    assemblies: FlatHierarchyItem[];
    blocks: FlatHierarchyItem[];
    panchayatWards: FlatHierarchyItem[];
    pollingBooths: FlatHierarchyItem[];
  }>({
    countries: [],
    states: [],
    districts: [],
    assemblies: [],
    blocks: [],
    panchayatWards: [],
    pollingBooths: [],
  });

  // ============================================================
  // DIALOG STATES
  // ============================================================
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DevelopmentProject | null>(
    null,
  );
  const [viewingItem, setViewingItem] = useState<DevelopmentProject | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<DevelopmentProject>>({
    project_code: "",
    project_name: "",
    project_type: "",
    project_category: "",
    description: "",
    district_id: "",
    assembly_id: "",
    block_id: "",
    panchayat_ward_id: "",
    polling_booth_id: "",
    village: "",
    budget: 0,
    allocated_amount: 0,
    start_date: "",
    expected_completion: "",
    actual_completion: "",
    progress_percentage: 0,
    project_status: "Planning",
    fund_source: "General",
    client_id: "",
  });

  const [formImages, setFormImages] = useState<ImageItem[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);

  const fundSources = [
    "General",
    "MLA-LAD",
    "MP-LAD",
    "State",
    "Central",
    "Other",
  ];

  // ============================================================
  // HELPER FUNCTION FOR DISPLAY NAMES
  // ============================================================

  const getDisplayName = (
    id: string | undefined,
    items: FlatHierarchyItem[],
    defaultText: string,
  ) => {
    if (!id) return defaultText;
    const item = items.find((i) => i.id === id);
    return item?.name || id;
  };

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchClients = async () => {
    try {
      setLoadingClients(true);
      const response = await clientsAPI.getAll(0, 100);
      console.log("📋 Clients response:", response);
      setClients(response.items || []);
    } catch (error) {
      console.error("Error fetching clients:", error);
    } finally {
      setLoadingClients(false);
    }
  };

  const fetchClientRoleForSelectedClient = async (clientId: string) => {
    try {
      setLoadingClientRole(true);
      const role = await clientRoleAPI.getClientRole(clientId);
      setSelectedClientRole(role);
      
      // Update available project types based on client role
      let types: string[];
      if (role.available_project_types && role.available_project_types.length > 0) {
        types = role.available_project_types;
      } else {
        types = getProjectTypesForRole(role.role);
      }
      
      // For Platform Admin, add "General Project" as an option too
      if (isPlatformAdmin) {
        // Add all project types for Platform Admin
        const allTypes = ["Assembly Project", "State Project", "Parliament Project", "Country Project", "Party Project", "General Project"];
        // Merge with the role-specific types, ensuring no duplicates
        const mergedTypes = [...new Set([...allTypes, ...types])];
        setAvailableProjectTypes(mergedTypes);
      } else {
        setAvailableProjectTypes(types);
      }
      
      const defaultType = role.default_project_type || getDefaultProjectTypeForRole(role.role);
      setSelectedProjectType(defaultType);
      setFormData(prev => ({ ...prev, project_type: defaultType }));
      
      console.log("📋 Client role loaded:", role);
      console.log("📋 Available project types:", types);
      console.log("📋 Default project type:", defaultType);
      
    } catch (error) {
      console.error("Error fetching client role:", error);
    } finally {
      setLoadingClientRole(false);
    }
  };

  const fetchClientRole = async () => {
    try {
      setLoadingRole(true);
      const role = await clientRoleAPI.getMyRole();
      setClientRole(role);

      let types: string[];
      if (
        role.available_project_types &&
        role.available_project_types.length > 0
      ) {
        types = role.available_project_types;
      } else {
        types = getProjectTypesForRole(role.role);
      }
      
      // For Platform Admin, add all project types
      if (isPlatformAdmin) {
        const allTypes = ["Assembly Project", "State Project", "Parliament Project", "Country Project", "Party Project", "General Project"];
        const mergedTypes = [...new Set([...allTypes, ...types])];
        setAvailableProjectTypes(mergedTypes);
      } else {
        setAvailableProjectTypes(types);
      }

      const defaultType =
        role.default_project_type || getDefaultProjectTypeForRole(role.role);
      setSelectedProjectType(defaultType);

      if (role.tabs.length > 0) {
        setActiveTab(role.tabs[0]);
      }
    } catch (error: any) {
      console.error("Error fetching client role:", error);
      if (error.message?.includes("log in") || error.response?.status === 401) {
        router.push("/login");
        return;
      }
      const defaultRole = {
        client_id: "",
        client_name: "",
        client_code: "",
        is_mp: false,
        is_mla: false,
        is_minister: false,
        is_party_president: false,
        role: "OTHER" as const,
        tabs: ["All Projects"],
        hierarchy_levels: ["all"],
      };
      setClientRole(defaultRole);
      setAvailableProjectTypes(["General Project"]);
      setSelectedProjectType("General Project");
      setActiveTab("All Projects");
    } finally {
      setLoadingRole(false);
    }
  };

  const fetchHierarchyData = async () => {
    try {
      const response = await flatHierarchyAPI.getFlatHierarchy(true);
      setHierarchyData({
        countries: response.countries || [],
        states: response.states || [],
        districts: response.pc_districts || [],
        assemblies: response.assemblies || [],
        blocks: response.blocks || [],
        panchayatWards: response.panchayat_wards || [],
        pollingBooths: response.polling_booths || [],
      });
    } catch (error) {
      console.error("Error fetching hierarchy data:", error);
    }
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const params: any = {
        search: searchTerm || undefined,
        limit: 100,
      };

      // For Platform Admin, use selected client_id
      if (isPlatformAdmin && selectedClientId) {
        params.client_id = selectedClientId;
        console.log(`📡 Filtering projects by client_id: ${selectedClientId}`);
      }

      if (filters.district_id) params.district_id = filters.district_id;
      if (filters.assembly_id) params.assembly_id = filters.assembly_id;
      if (filters.block_id) params.block_id = filters.block_id;
      if (filters.panchayat_ward_id)
        params.panchayat_ward_id = filters.panchayat_ward_id;
      if (filters.polling_booth_id)
        params.polling_booth_id = filters.polling_booth_id;
      if (filters.status) params.status = filters.status;
      if (filters.project_type) params.project_type = filters.project_type;
      if (filters.project_category)
        params.project_category = filters.project_category;
      if (filters.fund_source) params.fund_source = filters.fund_source;
      if (filters.state_id) params.state_id = filters.state_id;
      if (filters.country_id) params.country_id = filters.country_id;

      console.log("📡 Fetching projects with params:", params);

      const [projectsRes, statsRes] = await Promise.all([
        developmentProjectsAPI.getProjects(params),
        developmentProjectsAPI.getStats(),
      ]);

      console.log("📡 Projects response:", projectsRes);

      if (projectsRes && typeof projectsRes === "object") {
        if (Array.isArray(projectsRes.projects)) {
          setProjects(projectsRes.projects);
          console.log(`✅ Loaded ${projectsRes.projects.length} projects`);
          if (projectsRes.projects.length > 0) {
            console.log("First project:", projectsRes.projects[0]);
            console.log("Project type:", projectsRes.projects[0].project_type);
          }
        } else if (Array.isArray(projectsRes)) {
          setProjects(projectsRes);
          console.log(`✅ Loaded ${projectsRes.length} projects (array)`);
        } else {
          const possibleArray = Object.values(projectsRes).find((val) =>
            Array.isArray(val),
          );
          if (possibleArray) {
            setProjects(possibleArray);
            console.log(
              `✅ Loaded ${possibleArray.length} projects (from object values)`,
            );
          } else {
            setProjects([]);
            console.log("⚠️ No projects found in response");
          }
        }
      } else {
        setProjects([]);
        console.log("⚠️ Invalid projects response");
      }

      setStats(statsRes);
      console.log("📊 Stats:", statsRes);
    } catch (error) {
      console.error("❌ Error fetching projects:", error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // EFFECTS
  // ============================================================

  useEffect(() => {
    // Check user type from localStorage - both from user object and separate key
    const userStr = localStorage.getItem("user");
    const userTypeFromKey = localStorage.getItem("user_type");
    
    console.log("📋 User string from localStorage:", userStr);
    console.log("📋 user_type from separate key:", userTypeFromKey);
    
    let isPA = false;
    let type = "";
    
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        console.log("📋 User object:", user);
        
        // Try to get user_type from user object first, then from separate key
        type = user.user_type || userTypeFromKey || "";
        console.log("📋 Final user type:", type);
        
        isPA = type === "PLATFORM_ADMIN" || type === "PlatformAdmin";
        console.log("📋 Is Platform Admin:", isPA);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    } else {
      // If no user object but user_type exists
      if (userTypeFromKey) {
        type = userTypeFromKey;
        isPA = type === "PLATFORM_ADMIN" || type === "PlatformAdmin";
        console.log("📋 User type from key:", type);
        console.log("📋 Is Platform Admin:", isPA);
      }
    }
    
    setUserType(type);
    setIsPlatformAdmin(isPA);
    
    fetchClientRole();
    fetchHierarchyData();
  }, []);

  // Effect to fetch clients when Platform Admin is detected
  useEffect(() => {
    if (isPlatformAdmin) {
      console.log("👑 Platform Admin detected, fetching clients...");
      fetchClients();
    }
  }, [isPlatformAdmin]);

  // Effect to fetch client role when Platform Admin selects a client
  useEffect(() => {
    if (isPlatformAdmin && selectedClientId) {
      console.log("👑 Platform Admin selected client:", selectedClientId);
      fetchClientRoleForSelectedClient(selectedClientId);
      fetchProjects();
    }
  }, [selectedClientId, isPlatformAdmin]);

  useEffect(() => {
    if (clientRole && !isPlatformAdmin) {
      fetchProjects();
    }
  }, [filters, clientRole, activeTab]);

  // Reset to page 1 whenever the active tab or search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm]);

  // ============================================================
  // FORM FUNCTIONS
  // ============================================================

  const validateForm = () => {
    console.log("=== VALIDATING FORM ===");
    console.log("Current form data:", formData);

    const errors: Record<string, string> = {};

    // Required fields - always required
    if (!formData.project_code?.trim()) {
      errors.project_code = "Project Code is required";
      console.log("❌ project_code is missing");
    } else {
      console.log("✅ project_code:", formData.project_code);
    }

    if (!formData.project_name?.trim()) {
      errors.project_name = "Project Name is required";
      console.log("❌ project_name is missing");
    } else {
      console.log("✅ project_name:", formData.project_name);
    }

    // Check if project_type is selected
    const projectType = formData.project_type || selectedProjectType;
    if (!projectType || projectType === "") {
      errors.project_type = "Project Type is required";
      console.log("❌ project_type is missing");
    } else {
      console.log("✅ project_type:", projectType);
    }

    // Client ID is required for Platform Admin
    if (isPlatformAdmin && !formData.client_id) {
      errors.client_id = "Please select a Client";
      console.log("❌ client_id is missing for Platform Admin");
    } else {
      console.log("✅ client_id:", formData.client_id);
    }

    // Project category is optional - no validation needed

    // Assembly - only required for Assembly Project and State Project
    const needsAssembly = ["Assembly Project", "State Project"].includes(
      projectType,
    );
    if (needsAssembly && !formData.assembly_id) {
      errors.assembly_id = "Please select an Assembly";
      console.log("❌ assembly_id is missing");
    } else if (needsAssembly) {
      console.log("✅ assembly_id:", formData.assembly_id);
    }

    // Block - only required for certain project types
    const needsBlock = [
      "Assembly Project",
      "State Project",
      "Country Project",
      "General Project",
    ].includes(projectType);
    if (needsBlock && !formData.block_id) {
      errors.block_id = "Please select a Block";
      console.log("❌ block_id is missing");
    } else if (needsBlock) {
      console.log("✅ block_id:", formData.block_id);
    }

    // Budget is always required
    if (!formData.budget || formData.budget <= 0) {
      errors.budget = "Budget must be greater than 0";
      console.log("❌ budget is missing or <= 0");
    } else {
      console.log("✅ budget:", formData.budget);
    }

    // Fund source is always required
    if (!formData.fund_source) {
      errors.fund_source = "Please select a Fund Source";
      console.log("❌ fund_source is missing");
    } else {
      console.log("✅ fund_source:", formData.fund_source);
    }

    setFormErrors(errors);
    console.log("Validation errors:", errors);
    console.log("Is valid:", Object.keys(errors).length === 0);

    // Show alert with specific error messages
    if (Object.keys(errors).length > 0) {
      const errorMessages = Object.values(errors).join("\n");
      alert(`Please fix the following errors:\n\n${errorMessages}`);
    }

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    console.log("=== SUBMIT BUTTON CLICKED ===");
    console.log("Current form data:", formData);
    console.log("Selected project type:", selectedProjectType);
    console.log("Form images:", formImages);
    console.log("Is Platform Admin:", isPlatformAdmin);
    console.log("Client ID from form:", formData.client_id);

    // Step 1: Validate form
    const isValid = validateForm();
    console.log("Form validation result:", isValid);

    if (!isValid) {
      console.log("❌ Form validation failed.");
      return;
    }

    try {
      setSubmitting(true);
      console.log("✅ Form validation passed. Submitting...");

      if (editingItem?.id) {
        // UPDATE LOGIC
        console.log("Updating project:", editingItem.id);
        const formDataObj = new FormData();
        const fieldsToUpdate: string[] = [];

        if (formData.project_code) {
          formDataObj.append("project_code", formData.project_code);
          fieldsToUpdate.push("project_code");
        }
        if (formData.project_name) {
          formDataObj.append("project_name", formData.project_name);
          fieldsToUpdate.push("project_name");
        }
        if (formData.project_type) {
          formDataObj.append("project_type", formData.project_type);
          fieldsToUpdate.push("project_type");
        }
        if (formData.project_category) {
          formDataObj.append("project_category", formData.project_category);
          fieldsToUpdate.push("project_category");
        }
        if (formData.description) {
          formDataObj.append("description", formData.description);
          fieldsToUpdate.push("description");
        }
        if (formData.district_id) {
          formDataObj.append("district_id", formData.district_id);
          fieldsToUpdate.push("district_id");
        }
        if (formData.assembly_id) {
          formDataObj.append("assembly_id", formData.assembly_id);
          fieldsToUpdate.push("assembly_id");
        }
        if (formData.block_id) {
          formDataObj.append("block_id", formData.block_id);
          fieldsToUpdate.push("block_id");
        }
        if (formData.panchayat_ward_id) {
          formDataObj.append("panchayat_ward_id", formData.panchayat_ward_id);
          fieldsToUpdate.push("panchayat_ward_id");
        }
        if (formData.polling_booth_id) {
          formDataObj.append("polling_booth_id", formData.polling_booth_id);
          fieldsToUpdate.push("polling_booth_id");
        }
        if (formData.village) {
          formDataObj.append("village", formData.village);
          fieldsToUpdate.push("village");
        }
        if (formData.latitude !== undefined && formData.latitude !== null) {
          formDataObj.append("latitude", String(formData.latitude));
          fieldsToUpdate.push("latitude");
        }
        if (formData.longitude !== undefined && formData.longitude !== null) {
          formDataObj.append("longitude", String(formData.longitude));
          fieldsToUpdate.push("longitude");
        }
        if (formData.location_address) {
          formDataObj.append("location_address", formData.location_address);
          fieldsToUpdate.push("location_address");
        }
        if (formData.budget !== undefined && formData.budget !== null) {
          formDataObj.append("budget", String(formData.budget));
          fieldsToUpdate.push("budget");
        }
        if (
          formData.allocated_amount !== undefined &&
          formData.allocated_amount !== null
        ) {
          formDataObj.append(
            "allocated_amount",
            String(formData.allocated_amount || 0),
          );
          fieldsToUpdate.push("allocated_amount");
        }
        if (formData.start_date) {
          formDataObj.append("start_date", formData.start_date);
          fieldsToUpdate.push("start_date");
        }
        if (formData.expected_completion) {
          formDataObj.append(
            "expected_completion",
            formData.expected_completion,
          );
          fieldsToUpdate.push("expected_completion");
        }
        if (formData.actual_completion) {
          formDataObj.append("actual_completion", formData.actual_completion);
          fieldsToUpdate.push("actual_completion");
        }
        if (
          formData.progress_percentage !== undefined &&
          formData.progress_percentage !== null
        ) {
          formDataObj.append(
            "progress_percentage",
            String(formData.progress_percentage),
          );
          fieldsToUpdate.push("progress_percentage");
          if (formData.progress_percentage > 0) {
            formDataObj.append(
              "update_title",
              `Progress updated to ${formData.progress_percentage}%`,
            );
            formDataObj.append(
              "update_description",
              `Project progress updated to ${formData.progress_percentage}%`,
            );
          }
        }
        if (formData.project_status) {
          formDataObj.append("project_status", formData.project_status);
          fieldsToUpdate.push("project_status");
        }
        if (formData.fund_source) {
          formDataObj.append("fund_source", formData.fund_source);
          fieldsToUpdate.push("fund_source");
        }
        // For update, also allow client_id change for Platform Admin
        if (formData.client_id && isPlatformAdmin) {
          formDataObj.append("client_id", formData.client_id);
          fieldsToUpdate.push("client_id");
        }

        const hasNewImages = formImages.some((img) => img.file);
        if (hasNewImages) {
          formImages.forEach((image) => {
            if (image.file) {
              formDataObj.append("images", image.file);
            }
          });
          fieldsToUpdate.push("images");
        }

        if (fieldsToUpdate.length === 0) {
          alert("No fields to update. Please change at least one field.");
          setSubmitting(false);
          return;
        }

        console.log("Updating project with fields:", fieldsToUpdate);
        await developmentProjectsAPI.patchProjectWithImages(
          editingItem.id,
          formDataObj,
        );
        console.log("✅ Project updated successfully!");
      } else {
        // ============================================================
        // CREATE NEW PROJECT - WITH CLIENT_ID HANDLING
        // ============================================================
        console.log("Creating new project...");
        const formDataObj = new FormData();

        // Required fields
        console.log("Adding required fields...");
        const projectCode = formData.project_code || "";
        const projectName = formData.project_name || "";
        const projectType =
          formData.project_type || selectedProjectType || "General Project";

        formDataObj.append("project_code", projectCode);
        formDataObj.append("project_name", projectName);
        formDataObj.append("project_type", projectType);

        // ⭐⭐⭐ CRITICAL: Handle client_id for Platform Admin ⭐⭐⭐
        if (isPlatformAdmin) {
          // Platform Admin MUST provide client_id
          if (formData.client_id) {
            formDataObj.append("client_id", formData.client_id);
            console.log(`✅ Platform Admin: Client ID appended: ${formData.client_id}`);
          } else {
            console.error("❌ Platform Admin: client_id is missing!");
            alert("Please select a client before creating a project.");
            setSubmitting(false);
            return;
          }
        } else {
          // Non-Platform Admin: use client_id from role
          if (clientRole?.client_id) {
            formDataObj.append("client_id", clientRole.client_id);
            console.log(`✅ Non-Platform Admin: Client ID from role: ${clientRole.client_id}`);
          } else {
            console.warn("⚠️ No client_id available for non-Platform Admin");
          }
        }

        // Project category - optional
        if (formData.project_category) {
          formDataObj.append("project_category", formData.project_category);
          console.log(`Project Category: ${formData.project_category}`);
        }

        console.log(`Project Code: ${projectCode}`);
        console.log(`Project Name: ${projectName}`);
        console.log(`Project Type: ${projectType}`);
        console.log(`Client ID: ${formData.client_id || clientRole?.client_id || 'Not set'}`);

        // Optional location fields
        if (formData.district_id) {
          formDataObj.append("district_id", formData.district_id);
          console.log(`District: ${formData.district_id}`);
        }
        if (formData.assembly_id) {
          formDataObj.append("assembly_id", formData.assembly_id);
          console.log(`Assembly: ${formData.assembly_id}`);
        }
        if (formData.block_id) {
          formDataObj.append("block_id", formData.block_id);
          console.log(`Block: ${formData.block_id}`);
        }
        if (formData.budget) {
          formDataObj.append("budget", String(formData.budget));
          console.log(`Budget: ${formData.budget}`);
        }
        if (formData.fund_source) {
          formDataObj.append("fund_source", formData.fund_source);
          console.log(`Fund Source: ${formData.fund_source}`);
        }

        // Optional fields
        if (formData.description)
          formDataObj.append("description", formData.description);
        if (formData.panchayat_ward_id)
          formDataObj.append("panchayat_ward_id", formData.panchayat_ward_id);
        if (formData.polling_booth_id)
          formDataObj.append("polling_booth_id", formData.polling_booth_id);
        if (formData.village) formDataObj.append("village", formData.village);
        if (formData.latitude)
          formDataObj.append("latitude", String(formData.latitude));
        if (formData.longitude)
          formDataObj.append("longitude", String(formData.longitude));
        if (formData.location_address)
          formDataObj.append("location_address", formData.location_address);
        if (formData.allocated_amount)
          formDataObj.append(
            "allocated_amount",
            String(formData.allocated_amount),
          );
        if (formData.start_date)
          formDataObj.append("start_date", formData.start_date);
        if (formData.expected_completion)
          formDataObj.append(
            "expected_completion",
            formData.expected_completion,
          );
        if (formData.actual_completion)
          formDataObj.append("actual_completion", formData.actual_completion);
        if (
          formData.progress_percentage !== undefined &&
          formData.progress_percentage !== null
        ) {
          formDataObj.append(
            "progress_percentage",
            String(formData.progress_percentage),
          );
        }
        if (formData.project_status)
          formDataObj.append("project_status", formData.project_status);

        // Append images
        if (formImages.length > 0) {
          console.log(`Adding ${formImages.length} images...`);
          formImages.forEach((image) => {
            if (image.file) {
              console.log(`  - ${image.file.name} (${image.file.size} bytes)`);
              formDataObj.append("images", image.file);
            }
          });
        }

        // Log FormData contents for debugging
        console.log("=== FormData Contents ===");
        let hasClientId = false;
        for (let pair of formDataObj.entries()) {
          if (pair[0] === "client_id") {
            hasClientId = true;
            console.log(`✅ ${pair[0]}: ${pair[1]} (CLIENT ID FOUND)`);
          } else if (pair[1] instanceof File) {
            console.log(`${pair[0]}: ${pair[1].name} (${pair[1].size} bytes)`);
          } else {
            console.log(`${pair[0]}: ${pair[1]}`);
          }
        }
        if (!hasClientId) {
          console.error("❌ CLIENT ID NOT FOUND IN FORMDATA!");
          alert("Client ID is required. Please select a client.");
          setSubmitting(false);
          return;
        }
        console.log("=== End FormData ===");

        // Call the API
        console.log("📡 Calling API: POST /api/development/projects");
        const response =
          await developmentProjectsAPI.createProjectWithImages(formDataObj);
        console.log("✅ API Response:", response);
        alert("Project created successfully!");
      }

      await fetchProjects();
      closeDialog();
    } catch (error: any) {
      console.error("❌ Error saving project:", error);
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
      }
      const errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        "Failed to save project. Please try again.";
      alert(typeof errorMsg === "string" ? errorMsg : JSON.stringify(errorMsg));
    } finally {
      setSubmitting(false);
      console.log("=== SUBMIT COMPLETE ===");
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await developmentProjectsAPI.deleteProject(deletingId);
      await fetchProjects();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting project:", error);
    }
  };

  // ============================================================
  // DIALOG FUNCTIONS
  // ============================================================

  const openCreateDialog = () => {
    console.log("📝 Opening create dialog");
    setEditingItem(null);
    setFormData({
      project_code: "",
      project_name: "",
      project_type: selectedProjectType || "",
      project_category: "",
      description: "",
      district_id: "",
      assembly_id: "",
      block_id: "",
      panchayat_ward_id: "",
      polling_booth_id: "",
      village: "",
      budget: 0,
      allocated_amount: 0,
      start_date: "",
      expected_completion: "",
      actual_completion: "",
      progress_percentage: 0,
      project_status: "Planning",
      fund_source: "General",
      client_id: isPlatformAdmin ? "" : clientRole?.client_id || "",
    });
    setFormImages([]);
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: DevelopmentProject) => {
    setEditingItem(item);
    setFormData({ ...item });
    setFormImages([]);
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openViewDialog = (item: DevelopmentProject) => {
    setViewingItem(item);
    setIsViewDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
    setFormData({
      project_code: "",
      project_name: "",
      project_type: selectedProjectType || "",
      project_category: "",
      description: "",
      district_id: "",
      assembly_id: "",
      block_id: "",
      panchayat_ward_id: "",
      polling_booth_id: "",
      village: "",
      budget: 0,
      allocated_amount: 0,
      start_date: "",
      expected_completion: "",
      actual_completion: "",
      progress_percentage: 0,
      project_status: "Planning",
      fund_source: "General",
      client_id: isPlatformAdmin ? "" : clientRole?.client_id || "",
    });
    setFormImages([]);
    setFormErrors({});
  };

  // ============================================================
  // HELPER FUNCTIONS
  // ============================================================

  const getDistrictName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.districts.find((d) => d.id === id);
    return item?.name || id;
  };

  const getAssemblyName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.assemblies.find((a) => a.id === id);
    return item?.name || id;
  };

  const getBlockName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.blocks.find((b) => b.id === id);
    return item?.name || id;
  };

  const getPanchayatWardName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.panchayatWards.find((p) => p.id === id);
    return item?.name || id;
  };

  const getPollingBoothName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.pollingBooths.find((p) => p.id === id);
    return item?.name || id;
  };

  const getStateName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.states.find((s) => s.id === id);
    return item?.name || id;
  };

  const getCountryName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.countries.find((c) => c.id === id);
    return item?.name || id;
  };

  // ============================================================
  // FILTER PROJECTS BY ACTIVE TAB
  // ============================================================
  const getFilteredProjectsForTab = (tab: string): DevelopmentProject[] => {
    if (!Array.isArray(projects)) return [];

    const projectTypesForTab = TAB_TO_PROJECT_TYPES[tab];

    if (!projectTypesForTab || projectTypesForTab.length === 0) {
      return projects;
    }

    return projects.filter(
      (project) =>
        !!project.project_type &&
        projectTypesForTab.includes(project.project_type),
    );
  };

  // ============================================================
  // RENDER FUNCTIONS
  // ============================================================

  const handleRowClick = (projectId: string) => {
    router.push(`/election/development/${projectId}`);
  };

  const handleLocationChange = (lat: number, lng: number) => {
    setFormData({ ...formData, latitude: lat, longitude: lng });
  };

  const handleAddImage = (image: ImageItem) => {
    setFormImages((prev) => [...prev, image]);
  };

  const handleRemoveImage = (id: string) => {
    setFormImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSetPrimary = (id: string) => {
    setFormImages((prev) =>
      prev.map((img) => ({
        ...img,
        is_primary: img.id === id,
      })),
    );
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    setFormImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, caption } : img)),
    );
  };

  // ============================================================
  // RENDER HIERARCHY FILTERS
  // ============================================================

  const renderHierarchyFilters = () => {
    if (!clientRole) return null;

    const role = clientRole.role;
    const projectType =
      selectedProjectType || formData.project_type || "General Project";

    const districts = hierarchyData.districts || [];
    const assemblies = hierarchyData.assemblies || [];
    const blocks = hierarchyData.blocks || [];
    const panchayatWards = hierarchyData.panchayatWards || [];
    const pollingBooths = hierarchyData.pollingBooths || [];
    const states = hierarchyData.states || [];
    const countries = hierarchyData.countries || [];

    const getHierarchyDisplayName = (
      id: string | undefined,
      items: FlatHierarchyItem[],
      defaultText: string,
    ) => {
      if (!id) return defaultText;
      const item = items.find((i) => i.id === id);
      return item?.name || id;
    };

    const renderSelect = (
      value: string | undefined,
      onValueChange: (value: string) => void,
      items: FlatHierarchyItem[],
      placeholder: string,
      defaultText: string,
      disabled?: boolean,
    ) => {
      const displayValue = getHierarchyDisplayName(value, items, defaultText);

      return (
        <Select
          value={value || ""}
          onValueChange={(val: string | null) => {
            if (val !== null) {
              onValueChange(val);
            }
          }}
          disabled={disabled}
        >
          <SelectTrigger className="h-9 text-xs">
            <span className="flex-1 text-left text-sm truncate">
              {displayValue}
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">{placeholder}</SelectItem>
            {items.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    };

    // Common filter selects for all roles
    const statusSelect = (
      <Select
        value={filters.status || ""}
        onValueChange={(value) =>
          setFilters((prev) => ({ ...prev, status: value ?? "" }))
        }
      >
        <SelectTrigger className="h-9 text-xs">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">All Status</SelectItem>
          <SelectItem value="Planning">Planning</SelectItem>
          <SelectItem value="In Progress">In Progress</SelectItem>
          <SelectItem value="Completed">Completed</SelectItem>
          <SelectItem value="Delayed">Delayed</SelectItem>
          <SelectItem value="On Hold">On Hold</SelectItem>
          <SelectItem value="Cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>
    );

    const projectTypeSelect = (
      <Select
        value={filters.project_type || ""}
        onValueChange={(value) =>
          setFilters((prev) => ({ ...prev, project_type: value ?? "" }))
        }
      >
        <SelectTrigger className="h-9 text-xs">
          <SelectValue placeholder="All Types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">All Types</SelectItem>
          {availableProjectTypes.map((type) => (
            <SelectItem key={type} value={type}>
              {type}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );

    const projectCategorySelect = (
      <Select
        value={filters.project_category || ""}
        onValueChange={(value) =>
          setFilters((prev) => ({ ...prev, project_category: value ?? "" }))
        }
      >
        <SelectTrigger className="h-9 text-xs">
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">All Categories</SelectItem>
          {PROJECT_CATEGORIES.map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );

    const fundSourceSelect = (
      <Select
        value={filters.fund_source || ""}
        onValueChange={(value) =>
          setFilters((prev) => ({ ...prev, fund_source: value ?? "" }))
        }
      >
        <SelectTrigger className="h-9 text-xs">
          <SelectValue placeholder="All Fund Sources" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">All Fund Sources</SelectItem>
          {fundSources.map((source) => (
            <SelectItem key={source} value={source}>
              {source}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );

    if (role === "MLA") {
      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-8 gap-3 mt-4">
          {renderSelect(
            filters.assembly_id,
            (value) =>
              setFilters((prev) => ({
                ...prev,
                assembly_id: value,
                block_id: "",
              })),
            assemblies,
            "All Assemblies",
            "All Assemblies",
          )}
          {renderSelect(
            filters.block_id,
            (value) => setFilters((prev) => ({ ...prev, block_id: value })),
            blocks,
            "All Blocks",
            "All Blocks",
            !filters.assembly_id,
          )}
          {renderSelect(
            filters.panchayat_ward_id,
            (value) =>
              setFilters((prev) => ({ ...prev, panchayat_ward_id: value })),
            panchayatWards,
            "All Panchayat Wards",
            "All Panchayat Wards",
          )}
          {renderSelect(
            filters.polling_booth_id,
            (value) =>
              setFilters((prev) => ({ ...prev, polling_booth_id: value })),
            pollingBooths,
            "All Polling Booths",
            "All Polling Booths",
          )}
          {statusSelect}
          {projectTypeSelect}
          {projectCategorySelect}
        </div>
      );
    }

    if (role === "MLA_MINISTER") {
      const showState = [
        "State Project",
        "Country Project",
        "Party Project",
      ].includes(projectType);
      const showDistrict = [
        "State Project",
        "Country Project",
        "Party Project",
        "General Project",
      ].includes(projectType);
      const showAssembly = ["Assembly Project", "State Project"].includes(
        projectType,
      );
      const showBlock = [
        "Assembly Project",
        "State Project",
        "Country Project",
        "General Project",
      ].includes(projectType);

      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-8 gap-3 mt-4">
          {showState &&
            renderSelect(
              filters.state_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  state_id: value,
                  district_id: "",
                })),
              states,
              "All States",
              "All States",
            )}
          {showDistrict &&
            renderSelect(
              filters.district_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  district_id: value,
                  assembly_id: "",
                })),
              districts,
              "All Districts",
              "All Districts",
              showState && !filters.state_id,
            )}
          {showAssembly &&
            renderSelect(
              filters.assembly_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  assembly_id: value,
                  block_id: "",
                })),
              assemblies,
              "All Assemblies",
              "All Assemblies",
              showDistrict && !filters.district_id,
            )}
          {showBlock &&
            renderSelect(
              filters.block_id,
              (value) => setFilters((prev) => ({ ...prev, block_id: value })),
              blocks,
              "All Blocks",
              "All Blocks",
              showAssembly && !filters.assembly_id,
            )}
          {statusSelect}
          {projectTypeSelect}
          {projectCategorySelect}
          {fundSourceSelect}
        </div>
      );
    }

    if (role === "MP") {
      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4">
          {renderSelect(
            filters.district_id,
            (value) => setFilters((prev) => ({ ...prev, district_id: value })),
            districts,
            "All Districts",
            "All Districts",
          )}
          {statusSelect}
          {fundSourceSelect}
          {projectTypeSelect}
          {projectCategorySelect}
        </div>
      );
    }

    if (role === "MP_MINISTER") {
      const showCountry = ["Country Project", "Party Project"].includes(
        projectType,
      );
      const showState = [
        "State Project",
        "Country Project",
        "Party Project",
      ].includes(projectType);
      const showDistrict = [
        "State Project",
        "Country Project",
        "Party Project",
        "General Project",
      ].includes(projectType);
      const showBlock = [
        "Assembly Project",
        "State Project",
        "Country Project",
        "General Project",
      ].includes(projectType);

      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-8 gap-3 mt-4">
          {showCountry &&
            renderSelect(
              filters.country_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  country_id: value,
                  state_id: "",
                })),
              countries,
              "All Countries",
              "All Countries",
            )}
          {showState &&
            renderSelect(
              filters.state_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  state_id: value,
                  district_id: "",
                })),
              states,
              "All States",
              "All States",
              showCountry && !filters.country_id,
            )}
          {showDistrict &&
            renderSelect(
              filters.district_id,
              (value) =>
                setFilters((prev) => ({ ...prev, district_id: value })),
              districts,
              "All Districts",
              "All Districts",
              showState && !filters.state_id,
            )}
          {showBlock &&
            renderSelect(
              filters.block_id,
              (value) => setFilters((prev) => ({ ...prev, block_id: value })),
              blocks,
              "All Blocks",
              "All Blocks",
              showDistrict && !filters.district_id,
            )}
          {statusSelect}
          {projectTypeSelect}
          {projectCategorySelect}
          {fundSourceSelect}
        </div>
      );
    }

    // Default/OTHER role
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-3 mt-4">
        {renderSelect(
          filters.district_id,
          (value) =>
            setFilters((prev) => ({
              ...prev,
              district_id: value,
              assembly_id: "",
              block_id: "",
            })),
          districts,
          "All Districts",
          "All Districts",
        )}
        {renderSelect(
          filters.assembly_id,
          (value) =>
            setFilters((prev) => ({
              ...prev,
              assembly_id: value,
              block_id: "",
            })),
          assemblies,
          "All Assemblies",
          "All Assemblies",
          !filters.district_id,
        )}
        {renderSelect(
          filters.block_id,
          (value) => setFilters((prev) => ({ ...prev, block_id: value })),
          blocks,
          "All Blocks",
          "All Blocks",
          !filters.assembly_id,
        )}
        {renderSelect(
          filters.panchayat_ward_id,
          (value) =>
            setFilters((prev) => ({ ...prev, panchayat_ward_id: value })),
          panchayatWards,
          "All Panchayat Wards",
          "All Panchayat Wards",
        )}
        {renderSelect(
          filters.polling_booth_id,
          (value) =>
            setFilters((prev) => ({ ...prev, polling_booth_id: value })),
          pollingBooths,
          "All Polling Booths",
          "All Polling Booths",
        )}
        {statusSelect}
        {projectTypeSelect}
        {projectCategorySelect}
        {fundSourceSelect}
      </div>
    );
  };

  // ============================================================
  // RENDER TABS
  // ============================================================

  const renderTabs = () => {
    if (!clientRole) return null;

    const role = clientRole.role;
    const tabs = clientRole.tabs;

    if (tabs.length === 1) {
      return (
        <div className="mt-6">
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-lg font-semibold">{tabs[0]}</h2>
            <RoleBadge role={role} />
          </div>
          {renderProjectsTable(getFilteredProjectsForTab(tabs[0]))}
        </div>
      );
    }

    return (
      <div className="mt-6">
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {tabs.map((tab) => (
          <div key={tab} className={activeTab === tab ? "block" : "hidden"}>
            <div className="flex items-center gap-4 mb-4">
              <h2 className="text-lg font-semibold">{tab}</h2>
              <RoleBadge role={role} />
            </div>
            {activeTab === tab &&
              renderProjectsTable(getFilteredProjectsForTab(tab))}
          </div>
        ))}
      </div>
    );
  };

  // ============================================================
  // RENDER PROJECTS TABLE
  // ============================================================

  const renderProjectsTable = (
    projectsToShow: DevelopmentProject[] = projects,
  ) => {
    if (loading) {
      return (
        <div className="text-center py-8 text-slate-500">
          Loading projects...
        </div>
      );
    }

    const filteredItems = Array.isArray(projectsToShow)
      ? projectsToShow.filter(
          (item) =>
            item.project_name
              ?.toLowerCase()
              .includes(searchTerm.toLowerCase()) ||
            item.project_code?.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      : [];

    if (filteredItems.length === 0) {
      return (
        <div className="text-center py-8 text-slate-500">
          No projects found in this category. Click "Create Project" to add one.
        </div>
      );
    }

    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    const safePage = Math.min(currentPage, totalPages) || 1;
    const paginatedItems = filteredItems.slice(
      (safePage - 1) * itemsPerPage,
      safePage * itemsPerPage,
    );

    return (
      <>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Project Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>District</TableHead>
                <TableHead className="text-right">Budget</TableHead>
                <TableHead className="text-center">Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Fund Source</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.map((item, index) => (
                <TableRow
                  key={item.id || index}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer group"
                  onClick={() => handleRowClick(item.id!)}
                >
                  <TableCell className="text-sm text-slate-500">
                    {(safePage - 1) * itemsPerPage + index + 1}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">
                    {item.project_code}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-slate-900 dark:text-white group-hover:text-blue-600 group-hover:underline transition-colors">
                      {item.project_name}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs font-normal">
                      {item.project_type || "N/A"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs font-normal">
                      {item.project_category || "N/A"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {getDistrictName(item.district_id)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    ₹{item.budget?.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <ProgressBar
                        value={item.progress_percentage || 0}
                        className="w-16"
                      />
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {item.progress_percentage || 0}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={item.project_status} />
                  </TableCell>
                  <TableCell>
                    <FundSourceBadge source={item.fund_source} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        openViewDialog(item);
                      }}
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditDialog(item);
                      }}
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingId(item.id!);
                        setIsDeleteDialogOpen(true);
                      }}
                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-slate-500">
              Showing {(safePage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(safePage * itemsPerPage, filteredItems.length)} of{" "}
              {filteredItems.length} entries
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={safePage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </>
    );
  };

  // ============================================================
  // RENDER
  // ============================================================

  if (loadingRole) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-3 text-slate-500">Loading user profile...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Development Projects
            </h1>
            {clientRole && <RoleBadge role={clientRole.role} />}
            {isPlatformAdmin && (
              <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                Platform Admin
              </Badge>
            )}
          </div>
          <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
            <span>{clientRole?.client_name || "Client"}</span>
            {clientRole?.constituency && (
              <>
                <span>•</span>
                <span className="text-sm">{clientRole.constituency}</span>
              </>
            )}
            {clientRole?.party && (
              <>
                <span>•</span>
                <span className="text-sm">{clientRole.party}</span>
              </>
            )}
          </p>
        </div>
        <Button onClick={openCreateDialog} className="h-10">
          <Plus className="h-4 w-4 mr-2" />
          Create Project
        </Button>
      </div>

      {/* Platform Admin - Client Selection */}
      {isPlatformAdmin && (
        <Card className="border-0 shadow-sm bg-blue-50 dark:bg-blue-950/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Building className="h-5 w-5 text-blue-600" />
              <div className="flex-1">
                <Label className="text-sm font-medium text-blue-700 dark:text-blue-400">
                  Select Client
                </Label>
                <Select
                  value={selectedClientId}
                  onValueChange={(value) => {
                    setSelectedClientId(value);
                    setProjects([]);
                    setStats(null);
                  }}
                >
                  <SelectTrigger className="w-full max-w-md bg-white dark:bg-slate-800">
                    <SelectValue placeholder="Select a client to view projects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select a client...</SelectItem>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.client_name} ({client.client_code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {loadingClients && <Loader2 className="h-5 w-5 animate-spin text-blue-500" />}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Projects</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {stats.total_projects || 0}
                  </p>
                </div>
                <Building2 className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Completed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.completed || 0}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">In Progress</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {stats.in_progress || 0}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Delayed</p>
                  <p className="text-2xl font-bold text-red-600">
                    {stats.delayed || 0}
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Avg. Progress</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    {stats.average_progress || 0}%
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-indigo-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filters */}
      {!isPlatformAdmin || (isPlatformAdmin && selectedClientId) ? (
        <>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search projects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 h-10"
                  />
                </div>
                <Button variant="outline" onClick={fetchProjects} className="h-10">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>

              {renderHierarchyFilters()}
            </CardContent>
          </Card>

          {renderTabs()}
        </>
      ) : (
        <div className="text-center py-12 text-slate-500">
          <Building className="h-12 w-12 mx-auto mb-4 text-slate-400" />
          <p className="text-lg font-medium">Select a client to view projects</p>
          <p className="text-sm text-slate-400 mt-1">
            Please select a client from the dropdown above to see their development projects.
          </p>
        </div>
      )}

      {/* ============================================================
          DIALOGS
          ============================================================ */}

      {/* Create/Edit Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          console.log("Dialog open state changed:", open);
          if (!open && !submitting) {
            closeDialog();
          }
        }}
      >
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem
                ? "Edit Development Project"
                : "Create Development Project"}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Update the project details below."
                : "Fill in the details to create a new development project."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Client Selection - Only for Platform Admin */}
            {isPlatformAdmin && (
              <div className="space-y-2">
                <Label htmlFor="client_id">Client *</Label>
                <Select
                  value={formData.client_id || ""}
                  onValueChange={(value) => {
                    console.log("Client selected:", value);
                    setFormData({ ...formData, client_id: value ?? "" });
                    if (formErrors.client_id) {
                      setFormErrors({ ...formErrors, client_id: "" });
                    }
                  }}
                >
                  <SelectTrigger
                    className={formErrors.client_id ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder="Select a client" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select a client...</SelectItem>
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
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="project_code">Project Code *</Label>
                <Input
                  id="project_code"
                  placeholder="e.g., DEV001"
                  value={formData.project_code || ""}
                  onChange={(e) => {
                    setFormData({ ...formData, project_code: e.target.value });
                    if (formErrors.project_code) {
                      setFormErrors({ ...formErrors, project_code: "" });
                    }
                  }}
                  className={formErrors.project_code ? "border-red-500" : ""}
                />
                {formErrors.project_code && (
                  <p className="text-sm text-red-500">
                    {formErrors.project_code}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="project_name">Project Name *</Label>
                <Input
                  id="project_name"
                  placeholder="Enter project name"
                  value={formData.project_name || ""}
                  onChange={(e) => {
                    setFormData({ ...formData, project_name: e.target.value });
                    if (formErrors.project_name) {
                      setFormErrors({ ...formErrors, project_name: "" });
                    }
                  }}
                  className={formErrors.project_name ? "border-red-500" : ""}
                />
                {formErrors.project_name && (
                  <p className="text-sm text-red-500">
                    {formErrors.project_name}
                  </p>
                )}
              </div>
            </div>

            {/* Project Type Field - Dynamic based on selected client */}
            <div className="space-y-2">
              <Label htmlFor="project_type">Project Type *</Label>
              <Select
                value={formData.project_type || selectedProjectType}
                onValueChange={(value) => {
                  console.log("Project type selected:", value);
                  setFormData({ ...formData, project_type: value ?? "" });
                  setSelectedProjectType(value ?? "");
                  if (formErrors.project_type) {
                    setFormErrors({ ...formErrors, project_type: "" });
                  }
                }}
              >
                <SelectTrigger
                  className={formErrors.project_type ? "border-red-500" : ""}
                >
                  <SelectValue placeholder="Select Project Type" />
                </SelectTrigger>
                <SelectContent>
                  {availableProjectTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                  {isPlatformAdmin && (
                    <>
                      <SelectItem value="General Project">General Project</SelectItem>
                      <SelectItem value="Assembly Project">Assembly Project</SelectItem>
                      <SelectItem value="State Project">State Project</SelectItem>
                      <SelectItem value="Parliament Project">Parliament Project</SelectItem>
                      <SelectItem value="Country Project">Country Project</SelectItem>
                      <SelectItem value="Party Project">Party Project</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
              {formErrors.project_type && (
                <p className="text-sm text-red-500">
                  {formErrors.project_type}
                </p>
              )}
              {selectedClientRole && (
                <p className="text-xs text-slate-400 mt-1">
                  Role: {selectedClientRole.role} • Allowed types: {availableProjectTypes.join(", ")}
                </p>
              )}
            </div>

            {/* Project Category Field */}
            <div className="space-y-2">
              <Label htmlFor="project_category">Project Category</Label>
              <Select
                value={formData.project_category || ""}
                onValueChange={(value) => {
                  console.log("Project category selected:", value);
                  setFormData({ ...formData, project_category: value ?? "" });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Select Category</SelectItem>
                  {PROJECT_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="project_status">Status</Label>
                <Select
                  value={formData.project_status || "Planning"}
                  onValueChange={(value) =>
                    setFormData({ ...formData, project_status: value as any })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Planning">Planning</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Delayed">Delayed</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Fund Source Field */}
            <div className="space-y-2">
              <Label htmlFor="fund_source">Fund Source *</Label>
              <Select
                value={formData.fund_source || "General"}
                onValueChange={(value) => {
                  console.log("Fund source selected:", value);
                  setFormData({ ...formData, fund_source: value ?? "" });
                  if (formErrors.fund_source) {
                    setFormErrors({ ...formErrors, fund_source: "" });
                  }
                }}
              >
                <SelectTrigger
                  className={formErrors.fund_source ? "border-red-500" : ""}
                >
                  <SelectValue placeholder="Select Fund Source" />
                </SelectTrigger>
                <SelectContent>
                  {fundSources.map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.fund_source && (
                <p className="text-sm text-red-500">{formErrors.fund_source}</p>
              )}
            </div>

            {/* Dynamic Location Hierarchy based on Project Type */}
            <div className="space-y-2">
              <Label className="font-medium">Location Hierarchy</Label>
              <p className="text-xs text-slate-500 mb-2">
                Select location details (optional fields marked with *)
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Assembly - Show for Assembly, State projects */}
                {["Assembly Project", "State Project"].includes(
                  selectedProjectType,
                ) && (
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-500">
                      Assembly <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.assembly_id || ""}
                      onValueChange={(value) => {
                        console.log("Assembly selected:", value);
                        setFormData({
                          ...formData,
                          assembly_id: value ?? "",
                          block_id: "",
                        });
                        if (formErrors.assembly_id) {
                          setFormErrors({ ...formErrors, assembly_id: "" });
                        }
                      }}
                    >
                      <SelectTrigger
                        className={
                          formErrors.assembly_id ? "border-red-500" : ""
                        }
                      >
                        <SelectValue placeholder="-- Select Assembly --">
                          {formData.assembly_id
                            ? getDisplayName(
                                formData.assembly_id,
                                hierarchyData.assemblies,
                                "-- Select Assembly --",
                              )
                            : "-- Select Assembly --"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">-- Select Assembly --</SelectItem>
                        {hierarchyData.assemblies.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.assembly_id && (
                      <p className="text-xs text-red-500">
                        {formErrors.assembly_id}
                      </p>
                    )}
                  </div>
                )}

                {/* Block - Show for Assembly, State, Country, General projects */}
                {[
                  "Assembly Project",
                  "State Project",
                  "Country Project",
                  "General Project",
                ].includes(selectedProjectType) && (
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-500">
                      Block <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.block_id || ""}
                      onValueChange={(value) => {
                        console.log("Block selected:", value);
                        setFormData({ ...formData, block_id: value ?? "" });
                        if (formErrors.block_id) {
                          setFormErrors({ ...formErrors, block_id: "" });
                        }
                      }}
                      disabled={
                        !formData.assembly_id &&
                        !["Country Project", "General Project"].includes(
                          selectedProjectType,
                        )
                      }
                    >
                      <SelectTrigger
                        className={formErrors.block_id ? "border-red-500" : ""}
                      >
                        <SelectValue placeholder="-- Select Block --">
                          {formData.block_id
                            ? getDisplayName(
                                formData.block_id,
                                hierarchyData.blocks,
                                "-- Select Block --",
                              )
                            : "-- Select Block --"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">-- Select Block --</SelectItem>
                        {hierarchyData.blocks.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.block_id && (
                      <p className="text-xs text-red-500">
                        {formErrors.block_id}
                      </p>
                    )}
                    {!formData.assembly_id &&
                      !["Country Project", "General Project"].includes(
                        selectedProjectType,
                      ) && (
                        <p className="text-xs text-amber-500">
                          Please select Assembly first
                        </p>
                      )}
                  </div>
                )}

                {/* Panchayat Ward - Show for Assembly, General projects */}
                {["Assembly Project", "General Project"].includes(
                  selectedProjectType,
                ) && (
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-500">
                      Panchayat/Ward{" "}
                      <span className="text-slate-400">(Optional)</span>
                    </Label>
                    <Select
                      value={formData.panchayat_ward_id || ""}
                      onValueChange={(value) => {
                        setFormData({
                          ...formData,
                          panchayat_ward_id: value ?? "",
                        });
                      }}
                      disabled={!formData.block_id}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="-- Select Panchayat Ward --">
                          {formData.panchayat_ward_id
                            ? getDisplayName(
                                formData.panchayat_ward_id,
                                hierarchyData.panchayatWards,
                                "-- Select Panchayat Ward --",
                              )
                            : "-- Select Panchayat Ward --"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">
                          -- Select Panchayat Ward --
                        </SelectItem>
                        {hierarchyData.panchayatWards.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {!formData.block_id && (
                      <p className="text-xs text-amber-500">
                        Please select Block first
                      </p>
                    )}
                  </div>
                )}

                {/* Polling Booth - Show for Assembly, General projects */}
                {["Assembly Project", "General Project"].includes(
                  selectedProjectType,
                ) && (
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-500">
                      Polling Booth{" "}
                      <span className="text-slate-400">(Optional)</span>
                    </Label>
                    <Select
                      value={formData.polling_booth_id || ""}
                      onValueChange={(value) => {
                        setFormData({
                          ...formData,
                          polling_booth_id: value ?? "",
                        });
                      }}
                      disabled={!formData.panchayat_ward_id}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="-- Select Polling Booth --">
                          {formData.polling_booth_id
                            ? getDisplayName(
                                formData.polling_booth_id,
                                hierarchyData.pollingBooths,
                                "-- Select Polling Booth --",
                              )
                            : "-- Select Polling Booth --"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">
                          -- Select Polling Booth --
                        </SelectItem>
                        {hierarchyData.pollingBooths.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {!formData.panchayat_ward_id && (
                      <p className="text-xs text-amber-500">
                        Please select Panchayat Ward first
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Rest of the form remains the same... */}
            <div className="space-y-2">
              <Label htmlFor="village">Village</Label>
              <Input
                id="village"
                placeholder="Enter village name"
                value={formData.village || ""}
                onChange={(e) =>
                  setFormData({ ...formData, village: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budget">Budget (₹) *</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="Enter budget amount"
                  value={formData.budget || ""}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    console.log("Budget set to:", val);
                    setFormData({ ...formData, budget: val });
                    if (formErrors.budget) {
                      setFormErrors({ ...formErrors, budget: "" });
                    }
                  }}
                  className={formErrors.budget ? "border-red-500" : ""}
                />
                {formErrors.budget && (
                  <p className="text-sm text-red-500">{formErrors.budget}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="allocated_amount">Allocated Amount (₹)</Label>
                <Input
                  id="allocated_amount"
                  type="number"
                  placeholder="Enter allocated amount"
                  value={formData.allocated_amount || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      allocated_amount: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, start_date: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expected_completion">Expected Completion</Label>
                <Input
                  id="expected_completion"
                  type="date"
                  value={formData.expected_completion || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      expected_completion: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="actual_completion">Actual Completion</Label>
              <Input
                id="actual_completion"
                type="date"
                value={formData.actual_completion || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    actual_completion: e.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="progress_percentage">Progress (%)</Label>
              <Input
                id="progress_percentage"
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={formData.progress_percentage || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    progress_percentage: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Location</Label>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setIsLocationPickerOpen(true)}
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  Pick Location
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Latitude</Label>
                  <Input
                    type="number"
                    step="any"
                    placeholder="Enter latitude"
                    value={formData.latitude || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        latitude: parseFloat(e.target.value) || undefined,
                      })
                    }
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Longitude</Label>
                  <Input
                    type="number"
                    step="any"
                    placeholder="Enter longitude"
                    value={formData.longitude || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        longitude: parseFloat(e.target.value) || undefined,
                      })
                    }
                    className="font-mono"
                  />
                </div>
              </div>
              {formData.latitude && formData.longitude && (
                <div className="flex items-center gap-2 text-xs text-green-600">
                  <MapPin className="h-3 w-3" />
                  <span>
                    Location set: {formData.latitude.toFixed(6)},{" "}
                    {formData.longitude.toFixed(6)}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="location_address">Location Address</Label>
              <Input
                id="location_address"
                placeholder="Enter location address"
                value={formData.location_address || ""}
                onChange={(e) =>
                  setFormData({ ...formData, location_address: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter project description"
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={3}
              />
            </div>

            <ImageUploadSection
              images={formImages}
              onAddImage={handleAddImage}
              onRemoveImage={handleRemoveImage}
              onSetPrimary={handleSetPrimary}
              onUpdateCaption={handleUpdateCaption}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeDialog}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingItem ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Location Picker Dialog */}
      <Dialog
        open={isLocationPickerOpen}
        onOpenChange={setIsLocationPickerOpen}
      >
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Pick Location</DialogTitle>
            <DialogDescription>
              Search for a location, click on the map, or drag the marker to
              select coordinates.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <LocationPicker
              latitude={formData.latitude}
              longitude={formData.longitude}
              onLocationChange={handleLocationChange}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsLocationPickerOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={() => setIsLocationPickerOpen(false)}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Confirm Location
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {viewingItem?.project_name}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                {viewingItem?.project_code}
              </span>
              <StatusBadge status={viewingItem?.project_status} />
              <FundSourceBadge source={viewingItem?.fund_source} />
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Type
                </p>
                <p className="font-medium mt-0.5">
                  {viewingItem?.project_type || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Category
                </p>
                <p className="font-medium mt-0.5">
                  {viewingItem?.project_category || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Progress
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <ProgressBar
                    value={viewingItem?.progress_percentage || 0}
                    className="flex-1"
                  />
                  <span className="font-medium text-sm">
                    {viewingItem?.progress_percentage || 0}%
                  </span>
                </div>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Budget
                </p>
                <p className="font-medium font-mono mt-0.5">
                  ₹{viewingItem?.budget?.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Allocated
                </p>
                <p className="font-medium font-mono mt-0.5">
                  ₹{viewingItem?.allocated_amount?.toLocaleString() || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Fund Source
                </p>
                <p className="font-medium mt-0.5">
                  <FundSourceBadge source={viewingItem?.fund_source} />
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Start Date
                </p>
                <p className="font-medium mt-0.5">
                  {viewingItem?.start_date || "N/A"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Expected Completion
                </p>
                <p className="font-medium mt-0.5">
                  {viewingItem?.expected_completion || "N/A"}
                </p>
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                Location
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-500">District:</span>
                  <span className="ml-1 font-medium">
                    {getDistrictName(viewingItem?.district_id || "")}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Assembly:</span>
                  <span className="ml-1 font-medium">
                    {getAssemblyName(viewingItem?.assembly_id || "")}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Block:</span>
                  <span className="ml-1 font-medium">
                    {getBlockName(viewingItem?.block_id || "")}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Village:</span>
                  <span className="ml-1 font-medium">
                    {viewingItem?.village || "N/A"}
                  </span>
                </div>
                {viewingItem?.latitude && viewingItem?.longitude && (
                  <div className="col-span-2">
                    <span className="text-slate-500">Coordinates:</span>
                    <span className="ml-1 font-mono text-xs">
                      {viewingItem.latitude.toFixed(6)},{" "}
                      {viewingItem.longitude.toFixed(6)}
                    </span>
                  </div>
                )}
                {viewingItem?.panchayat_ward_id && (
                  <div className="col-span-2">
                    <span className="text-slate-500">Panchayat/Ward:</span>
                    <span className="ml-1 font-medium">
                      {getPanchayatWardName(viewingItem.panchayat_ward_id)}
                    </span>
                  </div>
                )}
                {viewingItem?.polling_booth_id && (
                  <div className="col-span-2">
                    <span className="text-slate-500">Polling Booth:</span>
                    <span className="ml-1 font-medium">
                      {getPollingBoothName(viewingItem.polling_booth_id)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {viewingItem?.description && (
              <div className="border-t pt-4">
                <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">
                  Description
                </p>
                <p className="text-sm">{viewingItem.description}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsViewDialogOpen(false)}
            >
              Close
            </Button>
            {viewingItem?.id && (
              <Button
                onClick={() => {
                  setIsViewDialogOpen(false);
                  openEditDialog(viewingItem);
                }}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this development project? This
              action cannot be undone.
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