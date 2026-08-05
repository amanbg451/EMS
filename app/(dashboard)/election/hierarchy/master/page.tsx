"use client";

import { useState, useEffect } from "react";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { hierarchyMasterAPI } from "@/app/services/api";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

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

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function HierarchyMaster() {
  // ========== STATE ==========
  const [treeData, setTreeData] = useState<TreeResponse | null>(null);
  const [flatData, setFlatData] = useState<FlatResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("tree");

  // ========== API CALLS ==========

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tree, flat] = await Promise.all([
        hierarchyMasterAPI.getTree(),
        hierarchyMasterAPI.getFlat(),
      ]);
      setTreeData(tree);
      setFlatData(flat);
      
      // Auto-expand first level
      const firstLevelIds = new Set<string>();
      tree.countries?.forEach((c: CountryNode) => firstLevelIds.add(c.id));
      setExpandedNodes(firstLevelIds);
    } catch (error) {
      console.error("Error fetching hierarchy data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ========== HANDLERS ==========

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

  const getNodeCount = (node: any, level: string): number => {
    if (!node) return 0;
    switch (level) {
      case "states":
        return node.states?.length || 0;
      case "pc_districts":
        return node.pc_districts?.length || 0;
      case "assemblies":
        return node.assemblies?.length || 0;
      case "blocks":
        return node.blocks?.length || 0;
      case "panchayat_wards":
        return node.panchayat_wards?.length || 0;
      case "polling_booths":
        return node.polling_booths?.length || 0;
      default:
        return 0;
    }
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

  // ========== RENDER TREE NODE ==========

  const renderTreeNode = (node: any, level: string, path: string[] = []) => {
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = level === "country" && node.states?.length > 0 ||
      level === "state" && node.pc_districts?.length > 0 ||
      level === "pc_district" && node.assemblies?.length > 0 ||
      level === "assembly" && node.blocks?.length > 0 ||
      level === "block" && node.panchayat_wards?.length > 0 ||
      level === "panchayat_ward" && node.polling_booths?.length > 0;

    const childLevel = level === "country" ? "state" :
      level === "state" ? "pc_district" :
      level === "pc_district" ? "assembly" :
      level === "assembly" ? "block" :
      level === "block" ? "panchayat_ward" :
      level === "panchayat_ward" ? "polling_booth" : "";

    const children = level === "country" ? node.states :
      level === "state" ? node.pc_districts :
      level === "pc_district" ? node.assemblies :
      level === "assembly" ? node.blocks :
      level === "block" ? node.panchayat_wards :
      level === "panchayat_ward" ? node.polling_booths : [];

    const childCount = children?.length || 0;

    return (
      <div key={node.id} className="relative">
        <div
          className={`flex items-center gap-2 py-1.5 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors ${
            searchTerm && node.name.toLowerCase().includes(searchTerm.toLowerCase())
              ? "bg-primary/5 border border-primary/20"
              : ""
          }`}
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
          <span className={getLevelColor(level)}>
            {getLevelIcon(level)}
          </span>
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
          <div className="ml-6 pl-2 border-l-2 border-slate-200 dark:border-slate-700 space-y-1 mt-1">
            {children.map((child: any) => renderTreeNode(child, childLevel, [...path, node.id]))}
          </div>
        )}
      </div>
    );
  };

  // ========== RENDER STATS CARDS ==========

  const renderStats = () => {
    if (!flatData) return null;

    const stats = [
      { label: "Countries", count: flatData.countries?.length || 0, icon: Globe, color: "text-blue-600" },
      { label: "States", count: flatData.states?.length || 0, icon: Map, color: "text-green-600" },
      { label: "PC Districts", count: flatData.pc_districts?.length || 0, icon: Building, color: "text-purple-600" },
      { label: "Assemblies", count: flatData.assemblies?.length || 0, icon: Building, color: "text-amber-600" },
      { label: "Blocks", count: flatData.blocks?.length || 0, icon: Layers, color: "text-cyan-600" },
      { label: "Panchayat Wards", count: flatData.panchayat_wards?.length || 0, icon: Home, color: "text-pink-600" },
      { label: "Polling Booths", count: flatData.polling_booths?.length || 0, icon: Vote, color: "text-red-600" },
    ];

    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-1">
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                  <p className="text-xl font-bold text-slate-900 dark:text-white">{stat.count}</p>
                </div>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  // ========== RENDER FLAT LIST ==========

  const renderFlatList = () => {
    if (!flatData) return null;

    const allItems = [
      { key: "countries", label: "Countries", items: flatData.countries, icon: Globe },
      { key: "states", label: "States", items: flatData.states, icon: Map },
      { key: "pc_districts", label: "PC Districts", items: flatData.pc_districts, icon: Building },
      { key: "assemblies", label: "Assemblies", items: flatData.assemblies, icon: Building },
      { key: "blocks", label: "Blocks", items: flatData.blocks, icon: Layers },
      { key: "panchayat_wards", label: "Panchayat Wards", items: flatData.panchayat_wards, icon: Home },
      { key: "polling_booths", label: "Polling Booths", items: flatData.polling_booths, icon: Vote },
    ];

    const filteredItems = allItems.map((group) => ({
      ...group,
      items: group.items?.filter((item: HierarchyNode) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      ) || [],
    }));

    const totalFiltered = filteredItems.reduce((sum, g) => sum + g.items.length, 0);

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
            <Card key={group.key} className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Icon className="h-4 w-4 text-primary" />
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
                  <ul className="space-y-1 max-h-60 overflow-y-auto">
                    {group.items.slice(0, 20).map((item: HierarchyNode) => (
                      <li
                        key={item.id}
                        className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary cursor-pointer truncate"
                        onClick={() => {
                          // Navigate to the specific level page
                          const routes: Record<string, string> = {
                            countries: "/election/hierarchy/countries",
                            states: "/election/hierarchy/states",
                            pc_districts: "/election/hierarchy/pc-districts",
                            assemblies: "/election/hierarchy/assemblies",
                            blocks: "/election/hierarchy/blocks",
                            panchayat_wards: "/election/hierarchy/panchayat-wards",
                            polling_booths: "/election/hierarchy/polling-booths",
                          };
                          if (routes[group.key]) {
                            window.location.href = routes[group.key];
                          }
                        }}
                      >
                        {item.name}
                      </li>
                    ))}
                    {group.items.length > 20 && (
                      <li className="text-xs text-slate-400">+{group.items.length - 20} more</li>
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

  // ========== RENDER ==========

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Hierarchy Master
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Complete view of all hierarchy levels
          </p>
        </div>
        <Button variant="outline" onClick={fetchData} className="h-10">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* ===== STATS ===== */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[...Array(7)].map((_, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <Skeleton className="h-8 w-12 mx-auto" />
                <Skeleton className="h-4 w-16 mx-auto mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        renderStats()
      )}

      {/* ===== SEARCH ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* ===== TABS ===== */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="tree">Tree View</TabsTrigger>
          <TabsTrigger value="flat">Flat View</TabsTrigger>
        </TabsList>

        {/* Tree View */}
        <TabsContent value="tree" className="pt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              {loading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : treeData?.countries?.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Globe className="h-12 w-12 mx-auto text-slate-300" />
                  <p className="mt-2">No hierarchy data found.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {treeData?.countries?.map((country) => renderTreeNode(country, "country"))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Flat View */}
        <TabsContent value="flat" className="pt-4">
          {loading ? (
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
          ) : (
            renderFlatList()
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}