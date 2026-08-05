'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import L from 'leaflet';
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
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  mlaladAPI,
  clientsAPI,
  type MlaLadProject,
  type DashboardSummary,
  type MlaLadFilters,
  type HierarchyNode,
  type HierarchyTreeResponse,
} from '@/app/services/api';

// ------------------------------------------------------------
//  DYNAMIC MAP COMPONENT – NO TOP‑LEVEL LEAFLET IMPORTS
// ------------------------------------------------------------
import dynamic from 'next/dynamic';

interface MapPickerProps {
  lat: number | null;
  lng: number | null;
  onLocationSelect: (lat: number, lng: number) => void;
  dialogOpen?: boolean; // used as key for remount
}

const MapPicker = ({ lat, lng, onLocationSelect, dialogOpen }: MapPickerProps) => {
  const [modules, setModules] = useState<{
    L: any;
    ReactLeaflet: any;
  } | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load Leaflet and react-leaflet only on client
  useEffect(() => {
    const loadModules = async () => {
      try {
        const [leaflet, reactLeaflet] = await Promise.all([
          import('leaflet'),
          import('react-leaflet'),
          import('leaflet/dist/leaflet.css'),
        ]);

        // Fix default icons
        const L = leaflet.default;
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });

        setModules({
          L: leaflet,
          ReactLeaflet: reactLeaflet,
        });
        setMapReady(true);
      } catch (err) {
        console.error('Leaflet load error:', err);
        toast.error('Map could not be loaded');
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

  // Click-to-pin: clicking anywhere on the map drops the marker there.
  const ClickHandler = useMemo(() => {
    if (!modules) return null;
    const { useMapEvents } = modules.ReactLeaflet;
    const Handler = ({ onClick }: { onClick: (clickLat: number, clickLng: number) => void }) => {
      useMapEvents({
        click(e: any) {
          onClick(e.latlng.lat, e.latlng.lng);
        },
      });
      return null;
    };
    return Handler;
  }, [modules]);

  // ------------------------------------------------------------
  // FIX: Leaflet's MapContainer `center` prop is only applied once,
  // at mount time. When lat/lng change afterwards (e.g. because
  // "Use Current Location" or reverse geocoding updates them), the
  // map view never moved even though the marker prop changed. This
  // small helper lives *inside* the MapContainer and imperatively
  // re-centers the view whenever the position changes.
  // Defined via useMemo (keyed on `modules`) so it isn't recreated
  // as a new component type on every render, which would otherwise
  // force needless remounts.
  // ------------------------------------------------------------
  const RecenterOnChange = useMemo(() => {
    if (!modules) return null;
    const { useMap } = modules.ReactLeaflet;
    const Recenter = ({ position: pos }: { position: [number, number] }) => {
      const map = useMap();
      useEffect(() => {
        if (pos) {
          map.setView(pos, map.getZoom());
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
    <div ref={containerRef} className="h-64 w-full rounded-md overflow-hidden border border-border-light">
      <MapContainer
        key={`map-${dialogOpen ? 'open' : 'closed'}`} // force remount
        center={currentPos || position}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        whenReady={() => { }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {RecenterOnChange && <RecenterOnChange position={currentPos || position} />}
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
        <span>Search above, click the map, or drag the pin to set the location</span>
        {currentPos && <span>Lat: {currentPos[0].toFixed(6)}, Lng: {currentPos[1].toFixed(6)}</span>}
      </div>
    </div>
  );
};

// ------------------------------------------------------------
//  COMMON UI HELPERS
// ------------------------------------------------------------
const Skeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className || ''}`} />
);

const DialogBody = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`flex-1 overflow-y-auto px-6 py-6 space-y-5 ${className || ''}`}>
    {children}
  </div>
);

// ------------------------------------------------------------
//  FORMATTING HELPERS
// ------------------------------------------------------------
// ------------------------------------------------------------
//  FORMATTING HELPERS - UPDATED
// ------------------------------------------------------------
const formatCurrency = (amount: string | number | undefined) => {
  if (!amount || amount === '0' || amount === 'NaN') return '₹0';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '₹0';
  
  // Format in Crores/Lakhs for better readability
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  } else if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} L`;
  } else if (num >= 1000) {
    return `₹${(num / 1000).toFixed(2)} K`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const formatCurrencyShort = (amount: string | number | undefined) => {
  if (!amount) return '₹0';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '₹0';
  if (num >= 1e7) return `₹${(num / 1e7).toFixed(1)}Cr`;
  if (num >= 1e5) return `₹${(num / 1e5).toFixed(1)}L`;
  if (num >= 1e3) return `₹${(num / 1e3).toFixed(1)}K`;
  return `₹${num}`;
};

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Approved: 'bg-green-100 text-green-800 border-green-200',
    'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
    Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'On Hold': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    Cancelled: 'bg-red-100 text-red-800 border-red-200',
    Planning: 'bg-gray-100 text-gray-800 border-gray-200',
  };
  return map[status] || 'bg-gray-100 text-gray-800 border-gray-200';
};

const getProgressFromStatus = (status: string): number => {
  const map: Record<string, number> = {
    Completed: 100,
    'In Progress': 50,
    Approved: 10,
    'On Hold': 20,
    Cancelled: 0,
    Planning: 0,
  };
  return map[status] ?? 0;
};



// ------------------------------------------------------------
//  MINISTER PROFILE CARD
// ------------------------------------------------------------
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
      style={{ backgroundColor: '#971d1d' }}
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
              <span className="text-xs text-white/60">2025-04-01 - 2026-03-31</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-white/70">MLA-LAD Allocation</span>
              <span className="text-lg font-bold">{formatCurrency(totalAllocation)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-white/70">Utilized</span>
              <span className="text-lg font-bold">{formatCurrency(utilized)}</span>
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
            <span className="text-lg font-bold text-white">{utilizationPercent}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ------------------------------------------------------------
//  KPI CARD
// ------------------------------------------------------------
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
            <p className="text-2xl font-bold text-text-primary tracking-tight">{value}</p>
            {subtitle && <p className="text-xs text-text-secondary">{subtitle}</p>}
          </div>
          <div className="rounded-full bg-primary/10 p-2.5 mt-1">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ------------------------------------------------------------
//  PROJECT CARD
// ------------------------------------------------------------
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
  const progress = project.progress_percentage ?? getProgressFromStatus(project.project_status);
  const isCompleted = progress === 100;

  const images = project.images || [];

  return (
    <Card className="border border-border-light hover:shadow-md transition-all duration-200 bg-white rounded-lg overflow-hidden">
      <CardContent className="p-4">
        <div className="flex gap-3">
          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-text-primary truncate">
                  {project.project_name}
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  {project.project_type || 'N/A'}
                </p>
              </div>
              <Badge className={`${getStatusColor(project.project_status)} border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap shrink-0`}>
                {project.project_status}
              </Badge>
            </div>

            {/* Amount */}
            <div className="flex items-center gap-2 mt-2">
              <p className="text-[10px] text-text-secondary">Amount</p>
              <p className="text-lg font-bold text-text-primary">{formatCurrencyShort(project.allocated_amount ?? "")}</p>
            </div>

            {/* Progress */}
            <div className="flex items-center gap-2 mt-2">
              <p className="text-[10px] text-text-secondary">Progress</p>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-blue-500'
                        }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-text-primary">{progress}%</span>
                </div>
              </div>
            </div>

            {/* Images Row */}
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
                        e.currentTarget.style.display = 'none';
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

            {/* Date Range */}
            <div className="flex items-center gap-1.5 text-[10px] text-text-secondary mt-2">
              <Calendar className="h-3 w-3 text-muted-foreground" />
              <span>
                {formatDate(project.start_date ?? "")} — {formatDate(project.expected_completion ?? "")}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-border-light">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1 text-xs h-7"
            onClick={() => onViewDetails(project)}
          >
            <Eye className="h-3 w-3" />
            View Details
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 text-xs h-7 px-2.5"
            onClick={() => onEdit(project)}
          >
            <Edit className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 text-xs h-7 px-2.5 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30 hover:border-destructive"
            onClick={() => onDelete(project.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// ------------------------------------------------------------
//  PROJECT FORM (with hierarchy fixes, geolocation, and map)
// ------------------------------------------------------------
interface ProjectFormProps {
  initialData?: MlaLadProject;
  onSubmit: (data: FormData) => void;
  onCancel: () => void;
  isLoading: boolean;
  categories: string[];
  hierarchyTree: HierarchyTreeResponse | null;
  dialogOpen: boolean; // for map key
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
  // ---------- Form state ----------
  const [formData, setFormData] = useState<Partial<MlaLadProject>>({
    project_name: '',
    project_type: '',
    description: '',
    district_id: '',
    assembly_id: '',
    block_id: '',
    panchayat_ward_id: '',
    polling_booth_id: '',
    village: '',
    latitude: null,
    longitude: null,
    location_address: '',
    budget: 0,
    allocated_amount: 0,
    start_date: '',
    expected_completion: '',
    actual_completion: '',
    progress_percentage: 0,
    project_status: 'Planning',
    ...initialData,
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);

  const [generatedCode, setGeneratedCode] = useState<string>('');

  // ---------- Hierarchy selection state ----------
  const [selectedCountryId, setSelectedCountryId] = useState<string>('');
  const [selectedStateId, setSelectedStateId] = useState<string>('');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('');
  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string>('');
  const [selectedBlockId, setSelectedBlockId] = useState<string>('');
  const [selectedPanchayatId, setSelectedPanchayatId] = useState<string>('');
  const [selectedPollingBoothId, setSelectedPollingBoothId] = useState<string>('');
  const [selectedClientId, setSelectedClientId] = useState<string>("");

  // ---------- Location search state (search-and-pin, no auto geolocation) ----------
  const [locationSearchQuery, setLocationSearchQuery] = useState('');
  const [locationSearchResults, setLocationSearchResults] = useState<any[]>([]);
  const [locationSearching, setLocationSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    if (!initialData && !generatedCode) {
      const generateCode = () => {
        try {
          const year = new Date().getFullYear();
          // Use timestamp + random for guaranteed uniqueness
          const timestamp = Date.now().toString().slice(-8);
          const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
          const code = `MLA-${year}-${timestamp}-${random}`;
          setGeneratedCode(code);
          console.log('Generated unique code:', code);
        } catch (error) {
          console.error('Error generating code:', error);
          // Ultimate fallback
          const year = new Date().getFullYear();
          const fallback = Math.random().toString(36).substring(2, 8).toUpperCase();
          const code = `MLA-${year}-${fallback}`;
          setGeneratedCode(code);
        }
      };

      generateCode();
    }
  }, [initialData, generatedCode]);

  // ---------- Build maps for fast lookup ----------
  const { nodeMap, parentMap } = useMemo(() => {
    const nodeMap = new Map<string, HierarchyNode>();
    const parentMap = new Map<string, string>(); // childId -> parentId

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

  // ---------- Get parent chain from a node ----------
  const getParentChain = useCallback(
    (id: string): string[] => {
      const chain: string[] = [];
      let current = id;
      while (current && parentMap.has(current)) {
        chain.unshift(current);
        current = parentMap.get(current) || '';
      }
      if (current && nodeMap.has(current)) {
        chain.unshift(current);
      }
      return chain;
    },
    [parentMap, nodeMap]
  );

  // ---------- Reset lower levels helper ----------
  const resetLowerLevels = useCallback(
    (level: 'country' | 'state' | 'district' | 'assembly' | 'block' | 'panchayat') => {
      switch (level) {
        case 'country':
          setSelectedStateId('');
          setSelectedDistrictId('');
          setSelectedAssemblyId('');
          setSelectedBlockId('');
          setSelectedPanchayatId('');
          handleChange('district_id', '');
          handleChange('assembly_id', '');
          handleChange('block_id', '');
          handleChange('panchayat_ward_id', '');
          handleChange('polling_booth_id', '');
          break;
        case 'state':
          setSelectedDistrictId('');
          setSelectedAssemblyId('');
          setSelectedBlockId('');
          setSelectedPanchayatId('');
          handleChange('district_id', '');
          handleChange('assembly_id', '');
          handleChange('block_id', '');
          handleChange('panchayat_ward_id', '');
          handleChange('polling_booth_id', '');
          break;
        case 'district':
          setSelectedAssemblyId('');
          setSelectedBlockId('');
          setSelectedPanchayatId('');
          handleChange('assembly_id', '');
          handleChange('block_id', '');
          handleChange('panchayat_ward_id', '');
          handleChange('polling_booth_id', '');
          break;
        case 'assembly':
          setSelectedBlockId('');
          setSelectedPanchayatId('');
          handleChange('block_id', '');
          handleChange('panchayat_ward_id', '');
          handleChange('polling_booth_id', '');
          break;
        case 'block':
          setSelectedPanchayatId('');
          handleChange('panchayat_ward_id', '');
          handleChange('polling_booth_id', '');
          break;
        case 'panchayat':
          handleChange('polling_booth_id', '');
          break;
      }
    },
    []
  );

  // ---------- Compute derived options ----------
  const countries = hierarchyTree?.countries || [];
  const states = useMemo(() => nodeMap.get(selectedCountryId)?.states || [], [nodeMap, selectedCountryId]);
  const districts = useMemo(() => nodeMap.get(selectedStateId)?.pc_districts || [], [nodeMap, selectedStateId]);
  const assemblies = useMemo(() => nodeMap.get(selectedDistrictId)?.assemblies || [], [nodeMap, selectedDistrictId]);
  const blocks = useMemo(() => nodeMap.get(selectedAssemblyId)?.blocks || [], [nodeMap, selectedAssemblyId]);
  const panchayats = useMemo(() => nodeMap.get(selectedBlockId)?.panchayat_wards || [], [nodeMap, selectedBlockId]);
  const pollingBooths = useMemo(() => nodeMap.get(selectedPanchayatId)?.polling_booths || [], [nodeMap, selectedPanchayatId]);

  // ---------- Validate selections ----------
  useEffect(() => {
    if (selectedCountryId && !countries.some(c => c.id === selectedCountryId)) {
      setSelectedCountryId('');
    }
  }, [countries, selectedCountryId]);

  useEffect(() => {
    if (selectedStateId && !states.some(s => s.id === selectedStateId)) {
      setSelectedStateId('');
    }
  }, [states, selectedStateId]);

  useEffect(() => {
    if (selectedDistrictId && !districts.some(d => d.id === selectedDistrictId)) {
      setSelectedDistrictId('');
      handleChange('district_id', '');
    }
  }, [districts, selectedDistrictId]);

  useEffect(() => {
    if (selectedAssemblyId && !assemblies.some(a => a.id === selectedAssemblyId)) {
      setSelectedAssemblyId('');
      handleChange('assembly_id', '');
    }
  }, [assemblies, selectedAssemblyId]);

  useEffect(() => {
    if (selectedBlockId && !blocks.some(b => b.id === selectedBlockId)) {
      setSelectedBlockId('');
      handleChange('block_id', '');
    }
  }, [blocks, selectedBlockId]);

  useEffect(() => {
    if (selectedPanchayatId && !panchayats.some(p => p.id === selectedPanchayatId)) {
      setSelectedPanchayatId('');
      handleChange('panchayat_ward_id', '');
      handleChange('polling_booth_id', '');
    }
  }, [panchayats, selectedPanchayatId]);
  useEffect(() => {
    console.log("selectedPanchayatId:", selectedPanchayatId);
    console.log("pollingBooths:", pollingBooths);
    if (selectedPollingBoothId && !pollingBooths.some(pb => pb.id === selectedPollingBoothId)) {
      setSelectedPollingBoothId('');
      handleChange('polling_booth_id', '');
    }
  }, [pollingBooths, selectedPollingBoothId]);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const res = await clientsAPI.getAll(0, 100);

        if (res.items?.length > 0) {
          setSelectedClientId(res.items[0].id);
        }
      } catch (error) {
        console.error("Failed to load clients", error);
      }
    };

    loadClients();
  }, []);

  // ---------- Edit mode: set selections from initialData ----------
  useEffect(() => {
    if (!hierarchyTree || !initialData) return;

    const { district_id, assembly_id, block_id, panchayat_ward_id, polling_booth_id } = initialData;

    if (district_id) {
      const chain = getParentChain(district_id);
      setSelectedCountryId(chain[0] || '');
      setSelectedStateId(chain[1] || '');
      setSelectedDistrictId(chain[2] || '');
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

  // ---------- Handlers ----------
  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // ---------- Reverse geocoding (OpenStreetMap Nominatim) ----------
  const reverseGeocode = useCallback(async (latVal: number, lngVal: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latVal}&lon=${lngVal}&zoom=18&addressdetails=1`,
        { headers: { Accept: 'application/json' } }
      );
      if (!res.ok) throw new Error('Reverse geocoding failed');
      const data = await res.json();
      const address = data?.display_name;
      if (address) {
        setFormData((prev) => ({ ...prev, location_address: address }));
      }
    } catch (err) {
      console.error('Reverse geocoding error:', err);
      // Non-fatal — keep the coordinates, just skip the auto-filled address.
      toast.error('Could not resolve address for this location. You can enter it manually.');
    }
  }, []);

  // ---------- Forward location search (Nominatim) — search, then pin ----------
  const searchLocation = useCallback(async (query: string) => {
    if (!query || query.trim().length < 3) return;
    setLocationSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
        { headers: { Accept: 'application/json' } }
      );
      if (!res.ok) throw new Error('Location search failed');
      const data = await res.json();
      setLocationSearchResults(Array.isArray(data) ? data : []);
      setShowSearchResults(true);
      if (!Array.isArray(data) || data.length === 0) {
        toast.error('No matching locations found. Try a different search.');
      }
    } catch (err) {
      console.error('Location search error:', err);
      toast.error('Could not search for that location. Please try again.');
      setLocationSearchResults([]);
    } finally {
      setLocationSearching(false);
    }
  }, []);

  // Debounce search-as-you-type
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationSearchQuery]);

  // Picking a search result drops the pin there and fills lat/lng/address —
  // no reverse geocoding round-trip needed since Nominatim's search result
  // already includes the display name and coordinates.
  const handleSelectSearchResult = (result: any) => {
    const latVal = parseFloat(result.lat);
    const lngVal = parseFloat(result.lon);
    if (isNaN(latVal) || isNaN(lngVal)) return;
    setFormData((prev) => ({
      ...prev,
      latitude: latVal,
      longitude: lngVal,
      location_address: result.display_name || prev.location_address,
    }));
    setLocationSearchQuery(result.display_name || '');
    setShowSearchResults(false);
    setLocationSearchResults([]);
  };

  // Dragging or clicking the pin on the map still auto-refreshes the
  // address via reverse geocoding, so it stays in sync with the exact pin.
  const handleMapLocationSelect = (mapLat: number, mapLng: number) => {
    setFormData((prev) => ({ ...prev, latitude: mapLat, longitude: mapLng }));
    reverseGeocode(mapLat, mapLng);
  };

  // ---------- Validation ----------
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.project_name?.trim()) newErrors.project_name = 'Project name is required';
    if (!formData.project_type) newErrors.project_type = 'Project type is required';
    if (!formData.district_id) newErrors.district_id = 'District is required';
    if (!formData.assembly_id) newErrors.assembly_id = 'Assembly is required';
    if (!formData.block_id) newErrors.block_id = 'Block is required';
    if (!formData.panchayat_ward_id) newErrors.panchayat_ward_id = 'Panchayat is required';
    if (!formData.budget || formData.budget <= 0) newErrors.budget = 'Budget must be greater than 0';
    if (!formData.allocated_amount || formData.allocated_amount <= 0)
      newErrors.allocated_amount = 'Allocated amount must be greater than 0';
    if (formData.progress_percentage !== undefined && ((formData.progress_percentage ?? 0) < 0 || (formData.progress_percentage ?? 0) > 100)) {
      newErrors.progress_percentage = 'Progress must be between 0 and 100';
    }
    if (formData.start_date && formData.expected_completion) {
      if (new Date(formData.expected_completion) < new Date(formData.start_date)) {
        newErrors.expected_completion = 'Expected completion cannot be before start date';
      }
    }
    if (formData.latitude !== undefined && formData.latitude !== null && isNaN(Number(formData.latitude))) {
      newErrors.latitude = 'Latitude must be a number';
    }
    if (formData.longitude !== undefined && formData.longitude !== null && isNaN(Number(formData.longitude))) {
      newErrors.longitude = 'Longitude must be a number';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
      console.log('Form submitted');

    
  if (!validate()) {
    console.log('Validation failed');
    return;
  }
  console.log('Validation passed');

    const clientId = selectedClientId;

    if (!clientId) {
      toast.error("Client not loaded.");
      return;
    }

    const submitData = new FormData();

    if (!initialData) {
      // Use the pre-generated code
      if (!generatedCode) {
        toast.error("Project code not generated. Please try again.");
        return;
      }
      submitData.append('project_code', generatedCode);
      console.log('Using project code:', generatedCode);
    }

    // Add all form fields
    const fields: (keyof MlaLadProject)[] = [
      'project_name', 'project_type', 'description',
      'district_id', 'assembly_id', 'block_id', 'panchayat_ward_id', 'polling_booth_id',
      'village', 'location_address', 'start_date', 'expected_completion', 'actual_completion',
      'project_status',
    ];
    fields.forEach(field => {
      const value = formData[field];
      if (value !== undefined && value !== null && value !== '') {
        submitData.append(field, String(value));
      }
    });

    const numericFields: (keyof MlaLadProject)[] = ['budget', 'allocated_amount', 'progress_percentage', 'latitude', 'longitude'];
    numericFields.forEach(field => {
      const value = formData[field];
      if (value !== undefined && value !== null && value !== '') {
        submitData.append(field, String(value));
      }
    });

    submitData.append('client_id', clientId);

    if (selectedFile) {
      submitData.append('image_file', selectedFile);
    }

    onSubmit(submitData);
  };

  const safeCategories = Array.isArray(categories) ? categories : [];
  const finalCategories = safeCategories.length > 0 ? safeCategories : ['Infrastructure', 'Health', 'Education', 'Agriculture', 'Irrigation', 'Roads'];

  // ---------- Render ----------
  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Section 1: Project Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">Project Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="project_name">Project Name <span className="text-destructive">*</span></Label>
            <Input
              id="project_name"
              value={formData.project_name || ''}
              onChange={(e) => handleChange('project_name', e.target.value)}
              placeholder="Enter project name"
              className={errors.project_name ? 'border-destructive' : ''}
            />
            {errors.project_name && <p className="text-xs text-destructive">{errors.project_name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="project_type">Project Type <span className="text-destructive">*</span></Label>
            <Select
              value={formData.project_type || ''}
              onValueChange={(val) => handleChange('project_type', val)}
            >
              <SelectTrigger className={errors.project_type ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {finalCategories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.project_type && <p className="text-xs text-destructive">{errors.project_type}</p>}
          </div>
          <div className="col-span-2 space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formData.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Enter description"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Location */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">Location</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Country */}
          <div className="space-y-2">
            <Label>Country</Label>
            <Select
              value={selectedCountryId}
              onValueChange={(val) => {
                setSelectedCountryId(val || '');
                resetLowerLevels('country');
              }}
            >
              <SelectTrigger>
                {selectedCountryId ? (
                  <SelectValue>{nodeMap.get(selectedCountryId)?.name || ''}</SelectValue>
                ) : (
                  <SelectValue placeholder="Select Country" />
                )}
              </SelectTrigger>
              <SelectContent>
                {countries.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* State */}
          <div className="space-y-2">
            <Label>State</Label>
            <Select
              value={selectedStateId}
              onValueChange={(val) => {
                setSelectedStateId(val || '');
                resetLowerLevels('state');
              }}
              disabled={!selectedCountryId}
            >
              <SelectTrigger>
                {selectedStateId ? (
                  <SelectValue>{nodeMap.get(selectedStateId)?.name || ''}</SelectValue>
                ) : (
                  <SelectValue placeholder="Select State" />
                )}
              </SelectTrigger>
              <SelectContent>
                {states.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* PC District */}
          <div className="space-y-2">
            <Label>PC District <span className="text-destructive">*</span></Label>
            <Select
              value={formData.district_id || ''}
              onValueChange={(val) => {
                handleChange('district_id', val);
                setSelectedDistrictId(val || '');
                resetLowerLevels('district');
              }}
              disabled={!selectedStateId}
            >
              <SelectTrigger className={errors.district_id ? 'border-destructive' : ''}>
                {formData.district_id ? (
                  <SelectValue>{nodeMap.get(formData.district_id)?.name || ''}</SelectValue>
                ) : (
                  <SelectValue placeholder="Select District" />
                )}
              </SelectTrigger>
              <SelectContent>
                {districts.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.district_id && <p className="text-xs text-destructive">{errors.district_id}</p>}
          </div>

          {/* Assembly */}
          <div className="space-y-2">
            <Label>Assembly <span className="text-destructive">*</span></Label>
            <Select
              value={formData.assembly_id || ''}
              onValueChange={(val) => {
                handleChange('assembly_id', val);
                setSelectedAssemblyId(val || '');
                resetLowerLevels('assembly');
              }}
              disabled={!formData.district_id}
            >
              <SelectTrigger className={errors.assembly_id ? 'border-destructive' : ''}>
                {formData.assembly_id ? (
                  <SelectValue>{nodeMap.get(formData.assembly_id)?.name || ''}</SelectValue>
                ) : (
                  <SelectValue placeholder="Select Assembly" />
                )}
              </SelectTrigger>
              <SelectContent>
                {assemblies.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.assembly_id && <p className="text-xs text-destructive">{errors.assembly_id}</p>}
          </div>

          {/* Block */}
          <div className="space-y-2">
            <Label>Block <span className="text-destructive">*</span></Label>
            <Select
              value={formData.block_id || ''}
              onValueChange={(val) => {
                handleChange('block_id', val);
                setSelectedBlockId(val || '');
                resetLowerLevels('block');
              }}
              disabled={!formData.assembly_id}
            >
              <SelectTrigger className={errors.block_id ? 'border-destructive' : ''}>
                {formData.block_id ? (
                  <SelectValue>{nodeMap.get(formData.block_id)?.name || ''}</SelectValue>
                ) : (
                  <SelectValue placeholder="Select Block" />
                )}
              </SelectTrigger>
              <SelectContent>
                {blocks.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.block_id && <p className="text-xs text-destructive">{errors.block_id}</p>}
          </div>

          {/* Panchayat / Ward */}
          <div className="space-y-2">
            <Label>Panchayat / Ward <span className="text-destructive">*</span></Label>
            <Select
              value={formData.panchayat_ward_id || ''}
              onValueChange={(val) => {
                handleChange('panchayat_ward_id', val);
                setSelectedPanchayatId(val || '');
                resetLowerLevels('panchayat');
              }}
              disabled={!formData.block_id}
            >
              <SelectTrigger className={errors.panchayat_ward_id ? 'border-destructive' : ''}>
                {formData.panchayat_ward_id ? (
                  <SelectValue>{nodeMap.get(formData.panchayat_ward_id)?.name || ''}</SelectValue>
                ) : (
                  <SelectValue placeholder="Select Panchayat" />
                )}
              </SelectTrigger>
              <SelectContent>
                {panchayats.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.panchayat_ward_id && <p className="text-xs text-destructive">{errors.panchayat_ward_id}</p>}
          </div>


          <div className="space-y-2">
            <Label>Polling Booth <span className="text-text-secondary text-xs">*</span></Label>
            <Select
              value={formData.polling_booth_id || ''}
              onValueChange={(val) => {
                handleChange('polling_booth_id', val);
                setSelectedPollingBoothId(val || '');
              }}
              disabled={!formData.panchayat_ward_id}
            >
              <SelectTrigger className={errors.polling_booth_id ? 'border-destructive' : ''}>
                {formData.polling_booth_id ? (
                  <SelectValue>{nodeMap.get(formData.polling_booth_id)?.name || ''}</SelectValue>
                ) : (
                  <SelectValue placeholder="Select Polling Booth" />
                )}
              </SelectTrigger>
              <SelectContent>
                {pollingBooths.map((pb) => (
                  <SelectItem key={pb.id} value={pb.id}>{pb.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!formData.polling_booth_id && (
              <p className="text-xs text-text-secondary">Select Panchayat first</p>
            )}
            {formData.polling_booth_id && pollingBooths.length === 0 && (
              <p className="text-xs text-amber-600">No polling booths found for this panchayat</p>
            )}
          </div>

          {/* Village */}
          <div className="space-y-2">
            <Label htmlFor="village">Village</Label>
            <Input
              id="village"
              value={formData.village || ''}
              onChange={(e) => handleChange('village', e.target.value)}
              placeholder="Enter village"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Location Map */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">Location Map</h3>

        <div className="space-y-2 relative">
          <Label htmlFor="location_search">Search Location</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="location_search"
              value={locationSearchQuery}
              onChange={(e) => setLocationSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  searchLocation(locationSearchQuery);
                }
              }}
              onFocus={() => {
                if (locationSearchResults.length > 0) setShowSearchResults(true);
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
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 border-b border-border-light last:border-0 flex items-start gap-2"
                >
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                  <span className="line-clamp-2">{result.display_name}</span>
                </button>
              ))}
            </div>
          )}
          <p className="text-xs text-text-secondary">
            Pick a search result to drop the pin automatically, or click/drag directly on the map below.
          </p>
        </div>

        <MapPicker
          lat={formData.latitude ?? null}
          lng={formData.longitude ?? null}
          onLocationSelect={handleMapLocationSelect}
          dialogOpen={dialogOpen}
        />
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              value={formData.latitude ?? ''}
              onChange={(e) => handleChange('latitude', e.target.value ? parseFloat(e.target.value) : null)}
              className={errors.latitude ? 'border-destructive' : ''}
            />
            {errors.latitude && <p className="text-xs text-destructive">{errors.latitude}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="longitude">Longitude</Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              value={formData.longitude ?? ''}
              onChange={(e) => handleChange('longitude', e.target.value ? parseFloat(e.target.value) : null)}
              className={errors.longitude ? 'border-destructive' : ''}
            />
            {errors.longitude && <p className="text-xs text-destructive">{errors.longitude}</p>}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="location_address">Location Address</Label>
          <Input
            id="location_address"
            value={formData.location_address || ''}
            onChange={(e) => handleChange('location_address', e.target.value)}
            placeholder="Auto-filled from map — you can edit if needed"
          />
        </div>
      </div>

      {/* Section 4: Financial */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">Financial</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="budget">Budget (₹) <span className="text-destructive">*</span></Label>
            <Input
              id="budget"
              type="number"
              value={formData.budget ?? ''}
              onChange={(e) => handleChange('budget', e.target.value ? parseFloat(e.target.value) : 0)}
              className={errors.budget ? 'border-destructive' : ''}
            />
            {errors.budget && <p className="text-xs text-destructive">{errors.budget}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="allocated_amount">Allocated Amount (₹) <span className="text-destructive">*</span></Label>
            <Input
              id="allocated_amount"
              type="number"
              value={formData.allocated_amount ?? ''}
              onChange={(e) => handleChange('allocated_amount', e.target.value ? parseFloat(e.target.value) : 0)}
              className={errors.allocated_amount ? 'border-destructive' : ''}
            />
            {errors.allocated_amount && <p className="text-xs text-destructive">{errors.allocated_amount}</p>}
          </div>
        </div>
      </div>

      {/* Section 5: Timeline */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">Timeline</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="start_date">Start Date</Label>
            <Input
              id="start_date"
              type="date"
              value={formData.start_date?.split('T')[0] || ''}
              onChange={(e) => handleChange('start_date', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expected_completion">Expected Completion</Label>
            <Input
              id="expected_completion"
              type="date"
              value={formData.expected_completion?.split('T')[0] || ''}
              onChange={(e) => handleChange('expected_completion', e.target.value)}
              className={errors.expected_completion ? 'border-destructive' : ''}
            />
            {errors.expected_completion && <p className="text-xs text-destructive">{errors.expected_completion}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="actual_completion">Actual Completion</Label>
            <Input
              id="actual_completion"
              type="date"
              value={formData.actual_completion?.split('T')[0] || ''}
              onChange={(e) => handleChange('actual_completion', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="progress_percentage">Progress Percentage</Label>
            <Input
              id="progress_percentage"
              type="number"
              min="0"
              max="100"
              value={formData.progress_percentage ?? ''}
              onChange={(e) => handleChange('progress_percentage', e.target.value ? parseInt(e.target.value) : 0)}
              className={errors.progress_percentage ? 'border-destructive' : ''}
            />
            {errors.progress_percentage && <p className="text-xs text-destructive">{errors.progress_percentage}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="project_status">Project Status</Label>
            <Select
              value={formData.project_status || 'Planning'}
              onValueChange={(val) => handleChange('project_status', val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Planning">Planning</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="On Hold">On Hold</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Section 6: Media */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">Media</h3>
        <div className="space-y-2">
          <Label htmlFor="project_image">Upload Project Image</Label>
          <div className="flex items-center gap-4">
            <Input
              id="project_image"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="flex-1"
            />
            {previewUrl && (
              <div className="relative h-16 w-16 overflow-hidden rounded-md border">
                <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
                  className="absolute -right-1 -top-1 rounded-full bg-destructive p-0.5 text-white hover:bg-destructive/80"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-border-light">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || isGeneratingCode} className="flex-1 gap-2">
          {(isLoading || isGeneratingCode) && <Loader2 className="h-4 w-4 animate-spin" />}
          {isGeneratingCode ? 'Generating Code...' : initialData ? 'Update Project' : 'Create Project'}
        </Button>
      </div>
    </form>
  );
};

// ------------------------------------------------------------
//  DETAIL VIEW MODAL
// ------------------------------------------------------------
const ProjectDetailModal = ({
  project,
  open,
  onClose,
  onEdit,
  onDelete,
}: {
  project: MlaLadProject | null;
  open: boolean;
  onClose: () => void;
  onEdit: (p: MlaLadProject) => void;
  onDelete: (id: string) => void;
}) => {
  if (!project) return null;

  const progress = project.progress_percentage ?? getProgressFromStatus(project.project_status);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">{project.project_name}</DialogTitle>
          <DialogDescription>
            <Badge className={`${getStatusColor(project.project_status)} border px-3 py-1 text-xs font-medium mt-1`}>
              {project.project_status}
            </Badge>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-text-secondary">Project Code</p>
              <p className="font-medium">{project.project_code}</p>
            </div>
            <div>
              <p className="text-text-secondary">Type</p>
              <p className="font-medium">{project.project_type || 'N/A'}</p>
            </div>
            <div>
              <p className="text-text-secondary">District</p>
              <p className="font-medium">{project.district_name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-text-secondary">Assembly</p>
              <p className="font-medium">{project.assembly_name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-text-secondary">Block</p>
              <p className="font-medium">{project.block_name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-text-secondary">Panchayat</p>
              <p className="font-medium">{project.panchayat_name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-text-secondary">Polling Booth</p>
              <p className="font-medium">{project.polling_booth_name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-text-secondary">Village</p>
              <p className="font-medium">{project.village || 'N/A'}</p>
            </div>
            <div>
              <p className="text-text-secondary">Budget</p>
              <p className="font-medium">{formatCurrency(project.budget ?? "")}</p>
            </div>
            <div>
              <p className="text-text-secondary">Allocated</p>
              <p className="font-medium">{formatCurrency(project.allocated_amount ?? "")}</p>
            </div>
            <div>
              <p className="text-text-secondary">Start Date</p>
              <p className="font-medium">{formatDate(project.start_date ?? "")}</p>
            </div>
            <div>
              <p className="text-text-secondary">Expected Completion</p>
              <p className="font-medium">{formatDate(project.expected_completion ?? "")}</p>
            </div>
          </div>

          <div>
            <p className="text-text-secondary text-sm">Progress</p>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${progress === 100 ? 'bg-emerald-500' : 'bg-blue-500'
                    }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-sm font-medium">{progress}%</span>
            </div>
          </div>

          {project.images && project.images.length > 0 && (
            <div>
              <p className="text-text-secondary text-sm">Images</p>
              <div className="flex gap-2 mt-1 flex-wrap">
                {project.images.map((img) => (
                  <img
                    key={img.id}
                    src={img.image_url}
                    alt={project.project_name}
                    className="h-24 w-auto rounded-md object-cover"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        <DialogFooter className="flex gap-3">
          <Button variant="outline" onClick={() => { onEdit(project); onClose(); }}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button variant="destructive" onClick={() => { onDelete(project.id); onClose(); }}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================
//  MAIN PAGE
// ============================================================

export default function MlaLadPage() {
  // ---------- State ----------
  const [projects, setProjects] = useState<MlaLadProject[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [hierarchyTree, setHierarchyTree] = useState<HierarchyTreeResponse | null>(null);
  const [totalProjects, setTotalProjects] = useState(0); // New state for unfiltered total
  // ---------- Hierarchy filter state ----------
  const [filterCountryId, setFilterCountryId] = useState<string>('');
  const [filterStateId, setFilterStateId] = useState<string>('');
  const [filterDistrictId, setFilterDistrictId] = useState<string>('');
  const [filterAssemblyId, setFilterAssemblyId] = useState<string>('');
  const [filterBlockId, setFilterBlockId] = useState<string>('');
  const [filterPanchayatId, setFilterPanchayatId] = useState<string>('');
  const [filterPollingBoothId, setFilterPollingBoothId] = useState<string>('');

  const [filters, setFilters] = useState<MlaLadFilters>({
    search: '',
    project_status: '',
    project_type: '',
    district_id: '',
    assembly_id: '',
    block_id: '',
    panchayat_ward_id: '',
    polling_booth_id: '',
    village: '',
    from_budget: undefined,
    to_budget: undefined,
    from_date: '',
    to_date: '',
    min_progress: undefined,
    max_progress: undefined,
    sort_by: 'created_at',
    order: 'desc',
    skip: 0,
    limit: 20,
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<MlaLadProject | undefined>();
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

  // Helper to get client ID
  const getClientId = useCallback(() => {
      console.log('🔵 getClientId called');
    if (typeof window === 'undefined') return null;
    try {
      /*const userStr = localStorage.getItem('user');*/
      const userStr= localStorage.getItem('client_id');
      console.log(userStr+"))))))))))))))))))))))))))))))))))))))))))))))))))");
      if (userStr) {
        const user = JSON.parse(userStr);
        return userStr
      }
    } catch {
      return null;
    }
    return null;
  }, []);
  // ---------- Compute derived filter options ----------
  const countries = hierarchyTree?.countries || [];
  const filterStates = useMemo(() =>
    hierarchyTree?.countries.find(c => c.id === filterCountryId)?.states || [],
    [hierarchyTree, filterCountryId]
  );
  const filterDistricts = useMemo(() =>
    filterStates.find(s => s.id === filterStateId)?.pc_districts || [],
    [filterStates, filterStateId]
  );
  const filterAssemblies = useMemo(() =>
    filterDistricts.find(d => d.id === filterDistrictId)?.assemblies || [],
    [filterDistricts, filterDistrictId]
  );
  const filterBlocks = useMemo(() =>
    filterAssemblies.find(a => a.id === filterAssemblyId)?.blocks || [],
    [filterAssemblies, filterAssemblyId]
  );
  const filterPanchayats = useMemo(() =>
    filterBlocks.find(b => b.id === filterBlockId)?.panchayat_wards || [],
    [filterBlocks, filterBlockId]
  );
  const filterPollingBooths = useMemo(() =>
    filterPanchayats.find(p => p.id === filterPanchayatId)?.polling_booths || [],
    [filterPanchayats, filterPanchayatId]
  );

  // ---------- Fetch summary ----------
  const fetchSummary = useCallback(async () => {
    try {
      const data = await mlaladAPI.getDashboardSummary();
      setSummary(data);
    } catch (error) {
      console.error('Summary error:', error);
      toast.error('Failed to load dashboard summary');
      // Keep existing summary, don't crash
    }
  }, []);

  // ---------- Fetch total project count (unfiltered) ----------
  const fetchTotalProjectCount = useCallback(async () => {
    try {
      const response = await mlaladAPI.getProjects({
        limit: 1,
        skip: 0
      });
      setTotalProjects(response.total);
    } catch (error) {
      console.error('Error fetching total project count:', error);
    }
  }, []);

  // ---------- Fetch projects ----------
  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const response = await mlaladAPI.getProjects(filters);
      setProjects(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error('Projects error:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // ---------- Fetch hierarchy (once) ----------
  const fetchHierarchy = useCallback(async () => {
    try {
      const tree = await mlaladAPI.getHierarchyTree();
      setHierarchyTree(tree);
    } catch (error) {
      console.error('Hierarchy error:', error);
      toast.error('Failed to load location hierarchy');
    }
  }, []);

  // ---------- Fetch categories ----------
  const fetchCategories = useCallback(async () => {
    if (summary && summary.projects_by_type) {
      const types = Object.keys(summary.projects_by_type);
      if (types.length > 0) {
        setCategories(types);
        return;
      }
    }
    setCategories(['Infrastructure', 'Health', 'Education', 'Agriculture', 'Irrigation', 'Roads']);
  }, [summary]);

  // ---------- Initial data loading ----------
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

  // ---------- Handlers ----------
  const handleFilterChange = (key: keyof MlaLadFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value, skip: 0 }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      project_status: '',
      project_type: '',
      district_id: '',
      assembly_id: '',
      block_id: '',
      panchayat_ward_id: '',
      polling_booth_id: '',
      village: '',
      from_budget: undefined,
      to_budget: undefined,
      from_date: '',
      to_date: '',
      min_progress: undefined,
      max_progress: undefined,
      sort_by: 'created_at',
      order: 'desc',
      skip: 0,
      limit: 20,
    });
    // Reset hierarchy filter states
    setFilterCountryId('');
    setFilterStateId('');
    setFilterDistrictId('');
    setFilterAssemblyId('');
    setFilterBlockId('');
    setFilterPanchayatId('');
    setFilterPollingBoothId('');
    setPage(1);
  };
  const handleCreate = () => {
    setSelectedProject(undefined);
    setIsDialogOpen(true);
  };

  const handleEdit = (project: MlaLadProject) => {
    setSelectedProject(project);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setProjectToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleViewDetails = (project: MlaLadProject) => {
    setSelectedProject(project);
    setIsDetailDialogOpen(true);
  };

 const handleFormSubmit = async (formData: FormData) => {
  try {
    setSubmitting(true);
    console.log('Submitting form data...', Object.fromEntries(formData));

    const userStr= localStorage.getItem('client_id');
    
    if (!userStr) {
      toast.error('Client ID not found. Please login again.');
      setSubmitting(false);
      return;
    }
    
    if (!formData.has('client_id')) {
      formData.append('client_id', userStr);
    }
      
    // Log FormData contents
    console.log('=== FormData contents ===');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}: ${value} (${typeof value})`);
    }

    if (selectedProject) {
      console.log('Updating project:', selectedProject.id);
      const response = await mlaladAPI.updateProject(selectedProject.id, formData);
      console.log('Update response:', response);
      
      toast.success('Project updated successfully!');
      setIsDialogOpen(false);
      setSelectedProject(undefined);
      await fetchProjects();
      await fetchSummary();
      await fetchTotalProjectCount();
      return;
    } else {
      console.log('Creating new project');
      const response = await mlaladAPI.createProject(formData);
      console.log('Create response:', response);
      
      toast.success('Project created successfully!');
      setIsDialogOpen(false);
      setSelectedProject(undefined);
      await fetchProjects();
      await fetchSummary();
      await fetchTotalProjectCount();
      return;
    }

  } catch (error: any) {
    console.error('=== FULL ERROR DETAILS ===');
    console.error('Error object:', error);
    
    // Log the full error response
    if (error?.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      console.error('Response headers:', error.response.headers);
      
      // Try to parse the response data if it's a string
      if (typeof error.response.data === 'string') {
        try {
          const parsed = JSON.parse(error.response.data);
          console.error('Parsed error data:', parsed);
        } catch (e) {
          console.error('Raw error string:', error.response.data);
        }
      }
    }
    
    // Check if it's an axios error
    if (error?.config) {
      console.error('Request config:', {
        url: error.config.url,
        method: error.config.method,
        data: error.config.data,
        headers: error.config.headers
      });
    }
    
    const errorMessage = error?.response?.data?.detail || error?.message || 'Failed to save project';
    toast.error(errorMessage);
    console.error('Error message to show:', errorMessage);
  } finally {
    setSubmitting(false);
  }
};

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    try {
      await mlaladAPI.deleteProject(projectToDelete);
      toast.success('Project deleted successfully!');
      setIsDeleteDialogOpen(false);
      setProjectToDelete(null);
      await fetchProjects();
      await fetchSummary();
      await fetchTotalProjectCount();
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const totalPages = Math.ceil(total / limit);
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    setFilters((prev) => ({ ...prev, skip: (newPage - 1) * limit }));
  };

  // ---------- Loading ----------
  if (loading && projects.length === 0) {
    return (
      <div className="container mx-auto p-6 space-y-6 max-w-7xl">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // ---------- Render ----------
  return (
    <div className="container mx-auto p-6 space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">MLA-LAD Fund Management</h1>
          <p className="text-sm text-text-secondary">
            Agriculture Minister · MLA Local Area Development Fund Utilization · Ramanujganj · FY 2025-26
          </p>
        </div>
        <Button onClick={handleCreate} className="gap-2 shadow-button">
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      {/* Minister Profile */}
      <MinisterProfile summary={summary} />

      {/* KPI Cards */}
      {/* KPI Cards - UPDATED */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
  <KpiCard
    title="Allocation"
    value={formatCurrency((summary as any)?.total_allocation)}
    icon={IndianRupee}
    subtitle="₹4 Cr Annual MLA Fund"
  />
  <KpiCard
    title="Approved"
    value={formatCurrency((summary as any)?.approved_amount)}
    icon={CheckCircle}
    subtitle={`${summary?.approved || 0} projects`}
  />
  <KpiCard
    title="Utilized"
    value={formatCurrency((summary as any)?.utilized_amount)}
    icon={CheckCircle2}
    subtitle={`${(summary as any)?.fund_utilization_percentage || 0}% used`}
  />
  <KpiCard
    title="Pending"
    value={formatCurrency((summary as any)?.pending_amount)}
    icon={Wallet}
    subtitle="Awaiting utilization"
  />
  <KpiCard
    title="Savings"
    value={formatCurrency((summary as any)?.savings_amount)}
    icon={CheckCircle2}
    subtitle="Unused funds"
  />
</div>

      {/* Filters Section */}
      <Card className="border-0 shadow-card rounded-2xl">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search projects..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              value={filters.project_status || 'all'}
              onValueChange={(val) => handleFilterChange('project_status', val === 'all' ? '' : val)}
            >
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Planning">Planning</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="On Hold">On Hold</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.project_type || 'all'}
              onValueChange={(val) => handleFilterChange('project_type', val === 'all' ? '' : val)}
            >
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={resetFilters} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Reset
            </Button>
          </div>

          <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-border-light">
            {/* Country */}
            {/* Country */}
            <div className="w-44">
              <Label className="text-xs text-text-secondary">Country</Label>
              <Select
                value={filterCountryId || 'Select Country'}
                onValueChange={(val) => {
                  const newVal = val === 'all' ? '' : (val ?? '');
                  setFilterCountryId(newVal);
                  setFilterStateId('');
                  setFilterDistrictId('');
                  setFilterAssemblyId('');
                  setFilterBlockId('');
                  setFilterPanchayatId('');
                  setFilterPollingBoothId('');
                  handleFilterChange('district_id', '');
                  handleFilterChange('assembly_id', '');
                  handleFilterChange('block_id', '');
                  handleFilterChange('panchayat_ward_id', '');
                  handleFilterChange('polling_booth_id', '');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Countries">
                    {filterCountryId && filterCountryId !== 'all'
                      ? countries.find(c => c.id === filterCountryId)?.name
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  {countries.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* State */}
            <div className="w-44">
              <Label className="text-xs text-text-secondary">State</Label>
              <Select
                value={filterStateId || 'Select State'}
                onValueChange={(val) => {
                  const newVal = val === 'all' ? '' : (val ?? '');
                  setFilterStateId(newVal);
                  setFilterDistrictId('');
                  setFilterAssemblyId('');
                  setFilterBlockId('');
                  setFilterPanchayatId('');
                  setFilterPollingBoothId('');
                  handleFilterChange('district_id', '');
                  handleFilterChange('assembly_id', '');
                  handleFilterChange('block_id', '');
                  handleFilterChange('panchayat_ward_id', '');
                  handleFilterChange('polling_booth_id', '');
                }}
                disabled={!filterCountryId}
              >
                <SelectTrigger>
                  <SelectValue placeholder={filterCountryId ? "Select State" : "Select Country First"}>
                    {filterStateId && filterStateId !== 'all'
                      ? filterStates.find(s => s.id === filterStateId)?.name
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {filterStates.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* District */}
            <div className="w-44">
              <Label className="text-xs text-text-secondary">District</Label>
              <Select
                value={filterDistrictId || 'Select District'}
                onValueChange={(val) => {
                  const newVal = val === 'all' ? '' : (val ?? '');
                  setFilterDistrictId(newVal);
                  setFilterAssemblyId('');
                  setFilterBlockId('');
                  setFilterPanchayatId('');
                  setFilterPollingBoothId('');
                  handleFilterChange('district_id', newVal);
                  handleFilterChange('assembly_id', '');
                  handleFilterChange('block_id', '');
                  handleFilterChange('panchayat_ward_id', '');
                  handleFilterChange('polling_booth_id', '');
                }}
                disabled={!filterStateId}
              >
                <SelectTrigger>
                  <SelectValue placeholder={filterStateId ? "Select District" : "Select State First"}>
                    {filterDistrictId && filterDistrictId !== 'all'
                      ? filterDistricts.find(d => d.id === filterDistrictId)?.name
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Districts</SelectItem>
                  {filterDistricts.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Assembly */}
            <div className="w-44">
              <Label className="text-xs text-text-secondary">Assembly</Label>
              <Select
                value={filterAssemblyId || 'Select Assembly'}
                onValueChange={(val) => {
                  const newVal = val === 'all' ? '' : (val ?? '');
                  setFilterAssemblyId(newVal);
                  setFilterBlockId('');
                  setFilterPanchayatId('');
                  setFilterPollingBoothId('');
                  handleFilterChange('assembly_id', newVal);
                  handleFilterChange('block_id', '');
                  handleFilterChange('panchayat_ward_id', '');
                  handleFilterChange('polling_booth_id', '');
                }}
                disabled={!filterDistrictId}
              >
                <SelectTrigger>
                  <SelectValue placeholder={filterDistrictId ? "Select Assembly" : "Select District First"}>
                    {filterAssemblyId && filterAssemblyId !== 'Select Assembly'
                      ? filterAssemblies.find(a => a.id === filterAssemblyId)?.name
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assemblies</SelectItem>
                  {filterAssemblies.map((a) => (
                    <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Block */}
            <div className="w-44">
              <Label className="text-xs text-text-secondary">Block</Label>
              <Select
                value={filterBlockId || 'Select Block'}
                onValueChange={(val) => {
                  const newVal = val === 'all' ? '' : (val ?? '');
                  setFilterBlockId(newVal);
                  setFilterPanchayatId('');
                  setFilterPollingBoothId('');
                  handleFilterChange('block_id', newVal);
                  handleFilterChange('panchayat_ward_id', '');
                  handleFilterChange('polling_booth_id', '');
                }}
                disabled={!filterAssemblyId}
              >
                <SelectTrigger>
                  <SelectValue placeholder={filterAssemblyId ? "Select Block" : "Select Assembly First"}>
                    {filterBlockId && filterBlockId !== 'select Block'
                      ? filterBlocks.find(b => b.id === filterBlockId)?.name
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Blocks</SelectItem>
                  {filterBlocks.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Panchayat */}
            <div className="w-44">
              <Label className="text-xs text-text-secondary">Panchayat</Label>
              <Select
                value={filterPanchayatId || 'select Panchayat'}
                onValueChange={(val) => {
                  const newVal = val === 'all' ? '' : (val ?? '');
                  setFilterPanchayatId(newVal);
                  setFilterPollingBoothId('');
                  handleFilterChange('panchayat_ward_id', newVal);
                  handleFilterChange('polling_booth_id', '');
                }}
                disabled={!filterBlockId}
              >
                <SelectTrigger>
                  <SelectValue placeholder={filterBlockId ? "Select Panchayat" : "Select Block First"}>
                    {filterPanchayatId && filterPanchayatId !== 'all'
                      ? filterPanchayats.find(p => p.id === filterPanchayatId)?.name
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Panchayats</SelectItem>
                  {filterPanchayats.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Polling Booth */}
            <div className="w-44">
              <Label className="text-xs text-text-secondary">Polling Booth</Label>
              <Select
                value={filterPollingBoothId || 'Select Booth'}
                onValueChange={(val) => {
                  const newVal = val === 'all' ? '' : (val ?? '');
                  setFilterPollingBoothId(newVal);
                  handleFilterChange('polling_booth_id', newVal);
                }}
                disabled={!filterPanchayatId}
              >
                <SelectTrigger>
                  <SelectValue placeholder={filterPanchayatId ? "Select Booth" : "Select Panchayat First"}>
                    {filterPollingBoothId && filterPollingBoothId !== 'all'
                      ? filterPollingBooths.find(pb => pb.id === filterPollingBoothId)?.name
                      : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Booths</SelectItem>
                  {filterPollingBooths.map((pb) => (
                    <SelectItem key={pb.id} value={pb.id}>{pb.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>


        </CardContent>
      </Card>

      {/* Showing count */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-text-secondary">
          Showing {projects.length} of {total} projects
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" className="gap-1">
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      {/* Project Grid */}
      {projects.length === 0 ? (
        <Card className="border-2 border-dashed border-border-light rounded-2xl">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FolderOpen className="h-16 w-16 text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-semibold text-text-primary mb-2">No MLA-LAD Projects Found</h3>
            <p className="text-text-secondary mb-6">
              {filters.search || filters.project_status || filters.project_type || filters.district_id
                ? 'Try adjusting your filters'
                : 'Get started by creating your first project'}
            </p>
            {(filters.search || filters.project_status || filters.project_type || filters.district_id) ? (
              <Button variant="outline" onClick={resetFilters}>Clear Filters</Button>
            ) : (
              <Button onClick={handleCreate} className="gap-2">
                <Plus className="h-4 w-4" />
                Create First Project
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onViewDetails={handleViewDetails}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-border-light">
              <p className="text-sm text-text-secondary">
                Showing {(page - 1) * limit + 1} – {Math.min(page * limit, total)} of {total} projects
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(Math.max(1, page - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="flex items-center px-3 text-sm">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedProject ? 'Edit Project' : 'Create MLA-LAD Project'}</DialogTitle>
            <DialogDescription>
              {selectedProject ? 'Update the project details below.' : 'Fill in the details to create a new MLA-LAD project.'}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ProjectForm
              initialData={selectedProject}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setIsDialogOpen(false);
                setSelectedProject(undefined);
              }}
              isLoading={submitting}
              categories={categories}
              hierarchyTree={hierarchyTree}
              dialogOpen={isDialogOpen}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Project?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the project and all associated data.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end pt-4 border-t border-border-light">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail View Modal */}
      <ProjectDetailModal
        project={selectedProject || null}
        open={isDetailDialogOpen}
        onClose={() => setIsDetailDialogOpen(false)}
        onEdit={(p) => {
          setIsDetailDialogOpen(false);
          handleEdit(p);
        }}
        onDelete={(id) => {
          setIsDetailDialogOpen(false);
          handleDelete(id);
        }}
      />
    </div>
  );
}