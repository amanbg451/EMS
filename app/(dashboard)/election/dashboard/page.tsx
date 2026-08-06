"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import {
  Users,
  Vote,
  MapPin,
  AlertTriangle,
  Calendar,
  ChevronRight,
  UserCheck,
  UserX,
  Clock,
  Award,
  FileText,
  Download,
  RefreshCw,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatedCard } from "@/components/common/AnimatedCard";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { FadeIn } from "@/components/common/FadeIn";

const statsData = [
  {
    title: "Total Voters",
    value: "24,847",
    change: "+12.5%",
    trend: "up",
    icon: Users,
  },
  {
    title: "Active Voters",
    value: "18,942",
    change: "+8.3%",
    trend: "up",
    icon: UserCheck,
  },
  {
    title: "Voter Turnout",
    value: "68.4%",
    change: "+5.1%",
    trend: "up",
    icon: Vote,
  },
  {
    title: "Active Booths",
    value: "186",
    change: "+3.2%",
    trend: "up",
    icon: MapPin,
  },
  {
    title: "Completed Campaigns",
    value: "42",
    change: "+15%",
    trend: "up",
    icon: Award,
  },
  {
    title: "Pending Complaints",
    value: "23",
    change: "-8.7%",
    trend: "down",
    icon: AlertTriangle,
  },
];

const demographicsData = [
  { name: "18-25", value: 4200 },
  { name: "26-35", value: 6800 },
  { name: "36-50", value: 7200 },
  { name: "51-65", value: 4500 },
  { name: "65+", value: 2147 },
];

const DEMO_COLORS = ["#dc2626", "#ef4444", "#f87171", "#fca5a5", "#fecaca"];

const registrationData = [
  { month: "Jan", voters: 240 },
  { month: "Feb", voters: 320 },
  { month: "Mar", voters: 280 },
  { month: "Apr", voters: 410 },
  { month: "May", voters: 390 },
  { month: "Jun", voters: 450 },
  { month: "Jul", voters: 520 },
  { month: "Aug", voters: 380 },
  { month: "Sep", voters: 460 },
  { month: "Oct", voters: 490 },
  { month: "Nov", voters: 430 },
  { month: "Dec", voters: 510 },
];

const turnoutData = [
  { month: "Jan", turnout: 45 },
  { month: "Feb", turnout: 48 },
  { month: "Mar", turnout: 52 },
  { month: "Apr", turnout: 55 },
  { month: "May", turnout: 58 },
  { month: "Jun", turnout: 62 },
  { month: "Jul", turnout: 65 },
  { month: "Aug", turnout: 61 },
  { month: "Sep", turnout: 64 },
  { month: "Oct", turnout: 68 },
  { month: "Nov", turnout: 66 },
  { month: "Dec", turnout: 68 },
];

const boothPerformanceData = [
  { name: "Zone A", registered: 3200, voted: 2100 },
  { name: "Zone B", registered: 2800, voted: 1900 },
  { name: "Zone C", registered: 3500, voted: 2400 },
  { name: "Zone D", registered: 2200, voted: 1500 },
  { name: "Zone E", registered: 2900, voted: 2000 },
];

const recentActivities = [
  {
    id: 1,
    user: "Rahul Kumar",
    action: "registered as a new voter",
    time: "2 minutes ago",
    avatar: "RK",
  },
  {
    id: 2,
    user: "Priya Sharma",
    action: "submitted a complaint",
    time: "15 minutes ago",
    avatar: "PS",
  },
  {
    id: 3,
    user: "Amit Singh",
    action: "volunteered for campaign",
    time: "1 hour ago",
    avatar: "AS",
  },
  {
    id: 4,
    user: "Sneha Patel",
    action: "updated booth information",
    time: "3 hours ago",
    avatar: "SP",
  },
  {
    id: 5,
    user: "Vikram Raj",
    action: "requested a meeting",
    time: "5 hours ago",
    avatar: "VR",
  },
];

const upcomingEvents = [
  {
    id: 1,
    title: "Voter Awareness Drive",
    date: "2026-08-15",
    location: "Zone A",
    status: "Upcoming",
  },
  {
    id: 2,
    title: "Booth Setup Review",
    date: "2026-08-18",
    location: "Headquarters",
    status: "Today",
  },
  {
    id: 3,
    title: "Campaign Strategy Meeting",
    date: "2026-08-20",
    location: "Online",
    status: "Upcoming",
  },
];

const StatCard = ({ stat, index }: { stat: any; index: number }) => {
  const Icon = stat.icon;
  const isUp = stat.trend === "up";

  return (
    <AnimatedCard hoverScale={1.02} className="border-0 shadow-sm">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.4 }}
      >
        <CardContent className="p-4 md:p-5">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {stat.title}
              </p>
              <p className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {stat.value}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <span
                  className={cn(
                    "text-xs font-medium flex items-center gap-0.5",
                    isUp
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400",
                  )}
                >
                  {isUp ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {stat.change}
                </span>
                <span className="text-xs text-slate-400">vs last month</span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/30 flex-shrink-0 ml-3">
              <Icon className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </CardContent>
      </motion.div>
    </AnimatedCard>
  );
};

export default function ElectionDashboardPage() {
  const [timeRange, setTimeRange] = useState("This Year");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* ===== HEADER ===== */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
            Election Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <AnimatedButton variant="outline" size="sm" className="h-9">
            <Calendar className="h-4 w-4 mr-2" />
            {timeRange}
          </AnimatedButton>
          <AnimatedButton size="sm" className="h-9 bg-red-600 hover:bg-red-700">
            <Download className="h-4 w-4 mr-2" />
            Export
          </AnimatedButton>
        </div>
      </motion.div>

      {/* ===== KPI CARDS - ALL AT TOP ===== */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {statsData.map((stat, index) => (
          <StatCard key={index} stat={stat} index={index} />
        ))}
      </div>

      {/* ===== CHARTS ROW 1 ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Voter Registration Trend */}
        <FadeIn delay={0.3}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Voter Registration
              </CardTitle>
              <CardDescription className="text-xs">
                Monthly registered voters
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={registrationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="voters" fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </FadeIn>

        {/* Voter Demographics */}
        <FadeIn delay={0.4}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Voter Demographics
              </CardTitle>
              <CardDescription className="text-xs">
                Age distribution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={demographicsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {demographicsData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={DEMO_COLORS[index % DEMO_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={30}
                    formatter={(value) => (
                      <span className="text-xs text-slate-600">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      {/* ===== CHARTS ROW 2 ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Voter Turnout Trend */}
        <FadeIn delay={0.5}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Voter Turnout
              </CardTitle>
              <CardDescription className="text-xs">
                Monthly turnout percentage
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={turnoutData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} domain={[40, 80]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="turnout"
                    stroke="#dc2626"
                    strokeWidth={2}
                    dot={{ fill: "#dc2626", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </FadeIn>

        {/* Booth Performance */}
        <FadeIn delay={0.6}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Booth Performance
              </CardTitle>
              <CardDescription className="text-xs">
                Registered vs Voted by Zone
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={boothPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="registered"
                    stackId="1"
                    stroke="#dc2626"
                    fill="#dc2626"
                    fillOpacity={0.2}
                  />
                  <Area
                    type="monotone"
                    dataKey="voted"
                    stackId="1"
                    stroke="#22c55e"
                    fill="#22c55e"
                    fillOpacity={0.2}
                  />
                  <Legend
                    formatter={(value) => (
                      <span className="text-xs text-slate-600">{value}</span>
                    )}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      {/* ===== RECENT ACTIVITY & UPCOMING EVENTS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Activity */}
        <FadeIn delay={0.7}>
          <Card className="border-0 shadow-sm lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Recent Activity
                </CardTitle>
                <CardDescription className="text-xs">
                  Latest actions across the platform
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700 hover:bg-red-50 h-7 text-xs"
              >
                View All
                <ChevronRight className="h-3 w-3 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.08 }}
                    className="flex items-start gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0"
                  >
                    <div className="h-8 w-8 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center text-xs font-semibold text-red-600 dark:text-red-400 flex-shrink-0">
                      {activity.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium text-slate-900 dark:text-white">
                          {activity.user}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {" "}
                          {activity.action}
                        </span>
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {activity.time}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </FadeIn>

        {/* Upcoming Events */}
        <FadeIn delay={0.8}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Upcoming Events
              </CardTitle>
              <CardDescription className="text-xs">Next 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingEvents.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 + index * 0.08 }}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700"
                  >
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {event.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      📍 {event.location}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        📅 {event.date}
                      </span>
                      <span
                        className={cn(
                          "text-xs px-2 py-0.5 rounded-full font-medium",
                          event.status === "Today"
                            ? "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                            : "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400",
                        )}
                      >
                        {event.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </motion.div>
  );
}
