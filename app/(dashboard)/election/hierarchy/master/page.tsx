"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Search,
  Globe,
  Map,
  Building,
  Layers,
  Home,
  Vote,
  Users,
  ChevronLeft,
  X,
  Loader2,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { hierarchyMasterAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface HierarchyNode {
  id: string;
  name: string;
}

interface BoothNode extends HierarchyNode {}

interface PanchayatWardNode extends HierarchyNode {
  polling_booths?: BoothNode[];
}

interface BlockNode extends HierarchyNode {
  panchayat_wards?: PanchayatWardNode[];
}

interface AssemblyNode extends HierarchyNode {
  blocks?: BlockNode[];
}

interface PCDistrictNode extends HierarchyNode {
  assemblies?: AssemblyNode[];
}

interface StateNode extends HierarchyNode {
  pc_districts?: PCDistrictNode[];
}

interface CountryNode extends HierarchyNode {
  states?: StateNode[];
}

interface TreeResponse {
  total_countries: number;
  countries: CountryNode[];
}

interface FlatResponse {
  countries: HierarchyNode[];
  states: HierarchyNode[];
  pc_districts: HierarchyNode[];
  assemblies: HierarchyNode[];
  blocks: HierarchyNode[];
  panchayat_wards: HierarchyNode[];
  polling_booths: HierarchyNode[];
}

const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {[...Array(7)].map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-center">
              <Skeleton className="h-8 w-12" />
            </div>
            <Skeleton className="h-4 w-16 mx-auto mt-2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

const TreeSkeleton = () => {
  return (
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
};

const FlatSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[...Array(4)].map((_, j) => (
                <Skeleton key={j} className="h-4 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default function HierarchyMaster() {
  const [treeData, setTreeData] = useState<TreeResponse | null>(null);
  const [flatData, setFlatData] = useState<FlatResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("tree");
  const [retryCount, setRetryCount] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [tree, flat] = await Promise.all([
        hierarchyMasterAPI.getTree(),
        hierarchyMasterAPI.getFlat(),
      ]);
      setTreeData(tree);
      setFlatData(flat);

      const firstLevelIds = new Set<string>();
      tree.countries?.forEach((c: CountryNode) => firstLevelIds.add(c.id));
      setExpandedNodes(firstLevelIds);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching hierarchy data:", error);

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
        setError("❌ Failed to load hierarchy data. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load hierarchy data. Please refresh.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchData();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchData]);

  const clearSearch = () => {
    setSearchTerm("");
  };

  const toggleNode = (id: string) => {
    setExpandedNodes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const getLevelIcon = (level: string) => {
    const icons: Record<string, any> = {
      country: Globe,
      state: Map,
      pc_district: Building,
      assembly: Building,
      block: Layers,
      panchayat_ward: Home,
      polling_booth: Vote,
    };
    const Icon = icons[level] || Globe;
    return <Icon className="h-4 w-4 flex-shrink-0" />;
  };

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      country: "text-blue-600",
      state: "text-green-600",
      pc_district: "text-purple-600",
      assembly: "text-amber-600",
      block: "text-cyan-600",
      panchayat_ward: "text-pink-600",
      polling_booth: "text-red-600",
    };
    return colors[level] || "text-slate-600";
  };

  const getLevelBadge = (level: string) => {
    const labels: Record<string, string> = {
      country: "Country",
      state: "State",
      pc_district: "PC District",
      assembly: "Assembly",
      block: "Block",
      panchayat_ward: "Panchayat Ward",
      polling_booth: "Booth",
    };
    return labels[level] || level;
  };

  const renderTreeNode = (node: any, level: string) => {
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren =
      (level === "country" && node.states?.length > 0) ||
      (level === "state" && node.pc_districts?.length > 0) ||
      (level === "pc_district" && node.assemblies?.length > 0) ||
      (level === "assembly" && node.blocks?.length > 0) ||
      (level === "block" && node.panchayat_wards?.length > 0) ||
      (level === "panchayat_ward" && node.polling_booths?.length > 0);

    const childLevel =
      level === "country"
        ? "state"
        : level === "state"
          ? "pc_district"
          : level === "pc_district"
            ? "assembly"
            : level === "assembly"
              ? "block"
              : level === "block"
                ? "panchayat_ward"
                : level === "panchayat_ward"
                  ? "polling_booth"
                  : "";

    const children =
      level === "country"
        ? node.states
        : level === "state"
          ? node.pc_districts
          : level === "pc_district"
            ? node.assemblies
            : level === "assembly"
              ? node.blocks
              : level === "block"
                ? node.panchayat_wards
                : level === "panchayat_ward"
                  ? node.polling_booths
                  : [];

    const childCount = children?.length || 0;
    const isHighlighted =
      searchTerm && node.name.toLowerCase().includes(searchTerm.toLowerCase());

    return (
      <motion.div
        key={node.id}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="relative"
      >
        <div
          className={cn(
            "flex items-center gap-2 py-1.5 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors",
            isHighlighted
              ? "bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800"
              : "",
          )}
          onClick={() => toggleNode(node.id)}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400 flex-shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400 flex-shrink-0" />
            )
          ) : (
            <span className="w-4 flex-shrink-0" />
          )}
          <span className={getLevelColor(level)}>{getLevelIcon(level)}</span>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {node.name}
          </span>
          {childCount > 0 && (
            <Badge variant="outline" className="ml-auto text-xs">
              {childCount} {childLevel.replace("_", " ")}
            </Badge>
          )}
          <Badge className="text-xs ml-1 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            {getLevelBadge(level)}
          </Badge>
        </div>

        {isExpanded && hasChildren && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="ml-6 pl-2 border-l-2 border-slate-200 dark:border-slate-700 space-y-1 mt-1"
          >
            {children.map((child: any) => renderTreeNode(child, childLevel))}
          </motion.div>
        )}
      </motion.div>
    );
  };

  const renderStats = () => {
    if (!flatData) return null;

    const stats = [
      {
        label: "Countries",
        count: flatData.countries?.length || 0,
        icon: Globe,
        color: "text-blue-600",
      },
      {
        label: "States",
        count: flatData.states?.length || 0,
        icon: Map,
        color: "text-green-600",
      },
      {
        label: "PC Districts",
        count: flatData.pc_districts?.length || 0,
        icon: Building,
        color: "text-purple-600",
      },
      {
        label: "Assemblies",
        count: flatData.assemblies?.length || 0,
        icon: Building,
        color: "text-amber-600",
      },
      {
        label: "Blocks",
        count: flatData.blocks?.length || 0,
        icon: Layers,
        color: "text-cyan-600",
      },
      {
        label: "Panchayat Wards",
        count: flatData.panchayat_wards?.length || 0,
        icon: Home,
        color: "text-pink-600",
      },
      {
        label: "Polling Booths",
        count: flatData.polling_booths?.length || 0,
        icon: Vote,
        color: "text-red-600",
      },
    ];

    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className="border-0 shadow-sm hover:shadow-md transition-shadow"
            >
              <CardContent className="p-4 text-center">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="flex items-center justify-center gap-1"
                >
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                  <p className="text-xl font-bold text-slate-900 dark:text-white">
                    {stat.count}
                  </p>
                </motion.div>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderFlatList = () => {
    if (!flatData) return null;

    const allItems = [
      {
        key: "countries",
        label: "Countries",
        items: flatData.countries,
        icon: Globe,
      },
      { key: "states", label: "States", items: flatData.states, icon: Map },
      {
        key: "pc_districts",
        label: "PC Districts",
        items: flatData.pc_districts,
        icon: Building,
      },
      {
        key: "assemblies",
        label: "Assemblies",
        items: flatData.assemblies,
        icon: Building,
      },
      { key: "blocks", label: "Blocks", items: flatData.blocks, icon: Layers },
      {
        key: "panchayat_wards",
        label: "Panchayat Wards",
        items: flatData.panchayat_wards,
        icon: Home,
      },
      {
        key: "polling_booths",
        label: "Polling Booths",
        items: flatData.polling_booths,
        icon: Vote,
      },
    ];

    const filteredItems = allItems.map((group) => ({
      ...group,
      items:
        group.items?.filter((item: HierarchyNode) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()),
        ) || [],
    }));

    const totalFiltered = filteredItems.reduce(
      (sum, g) => sum + g.items.length,
      0,
    );

    if (totalFiltered === 0 && searchTerm) {
      return (
        <div className="text-center py-12 text-slate-500">
          <Search className="h-12 w-12 mx-auto text-slate-300" />
          <p className="mt-2">No results found for "{searchTerm}"</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((group) => {
          const Icon = group.icon;
          return (
            <Card
              key={group.key}
              className="border-0 shadow-sm hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Icon className="h-4 w-4 text-red-600" />
                  {group.label}
                  <Badge variant="outline" className="ml-auto">
                    {group.items.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {group.items.length === 0 ? (
                  <p className="text-xs text-slate-400">No items</p>
                ) : (
                  <ul className="space-y-1 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
                    {group.items.slice(0, 20).map((item: HierarchyNode) => (
                      <motion.li
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-sm text-slate-600 dark:text-slate-400 hover:text-red-600 cursor-pointer truncate px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                        onClick={() => {
                          const routes: Record<string, string> = {
                            countries: "/election/hierarchy/countries",
                            states: "/election/hierarchy/states",
                            pc_districts: "/election/hierarchy/pc-districts",
                            assemblies: "/election/hierarchy/assemblies",
                            blocks: "/election/hierarchy/blocks",
                            panchayat_wards:
                              "/election/hierarchy/panchayat-wards",
                            polling_booths:
                              "/election/hierarchy/polling-booths",
                          };
                          if (routes[group.key]) {
                            window.location.href = routes[group.key];
                          }
                        }}
                      >
                        {item.name}
                      </motion.li>
                    ))}
                    {group.items.length > 20 && (
                      <li className="text-xs text-slate-400">
                        +{group.items.length - 20} more
                      </li>
                    )}
                  </ul>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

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
            Hierarchy Master
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete view of all hierarchy levels
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => fetchData()}
          className="h-10 cursor-pointer"
          disabled={loading}
        >
          <RefreshCw
            className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
          />
          Refresh
        </Button>
      </div>

      {/* ===== STATS ===== */}
      {loading ? <StatsSkeleton /> : renderStats()}

      {/* ===== SEARCH ===== */}
      {/* <Card className="border-0 shadow-sm"> */}
      <CardContent className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by name..."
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
              onClick={() => fetchData()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== TABS ===== */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="tree" className="cursor-pointer">
            Tree View
          </TabsTrigger>
          <TabsTrigger value="flat" className="cursor-pointer">
            Flat View
          </TabsTrigger>
        </TabsList>

        {/* Tree View */}
        <TabsContent value="tree" className="pt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              {loading ? (
                <TreeSkeleton />
              ) : treeData?.countries?.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Globe className="h-12 w-12 mx-auto text-slate-300" />
                  <p className="mt-2">No hierarchy data found.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {treeData?.countries?.map((country) =>
                    renderTreeNode(country, "country"),
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Flat View */}
        <TabsContent value="flat" className="pt-4">
          {loading ? <FlatSkeleton /> : renderFlatList()}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
