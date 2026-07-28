"use client";

import { useState } from "react";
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
  TrendingUp,
  Calendar,
  ChevronRight,
  UserCheck,
  UserX,
  Clock,
  Award,
  Building,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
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

// ============================================
// DUMMY DATA
// ============================================

// Stats Cards Data
const statsData = [
  {
    title: "Total Voters",
    value: "24,847",
    change: "+12.5%",
    trend: "up",
    icon: Users,
    color: "blue",
  },
  {
    title: "Active Booths",
    value: "186",
    change: "+3.2%",
    trend: "up",
    icon: MapPin,
    color: "green",
  },
  {
    title: "Voter Turnout",
    value: "68.4%",
    change: "+5.1%",
    trend: "up",
    icon: Vote,
    color: "purple",
  },
  {
    title: "Pending Complaints",
    value: "23",
    change: "-8.7%",
    trend: "down",
    icon: AlertTriangle,
    color: "red",
  },
];

// Voter Demographics (Pie Chart)
const demographicsData = [
  { name: "18-25", value: 4200 },
  { name: "26-35", value: 6800 },
  { name: "36-50", value: 7200 },
  { name: "51-65", value: 4500 },
  { name: "65+", value: 2147 },
];

const COLORS = ["#3b82f6", "#8b5cf6", "#22c55e", "#f59e0b", "#ef4444"];

// Monthly Voter Registration (Bar Chart)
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

// Voter Turnover Trend (Line Chart)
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

// Booth Performance (Area Chart)
const boothPerformanceData = [
  { name: "Zone A", registered: 3200, voted: 2100 },
  { name: "Zone B", registered: 2800, voted: 1900 },
  { name: "Zone C", registered: 3500, voted: 2400 },
  { name: "Zone D", registered: 2200, voted: 1500 },
  { name: "Zone E", registered: 2900, voted: 2000 },
];

// Recent Activities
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

// Upcoming Events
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

// ============================================
// DASHBOARD COMPONENT
// ============================================

export default function ElectionDashboardPage() {
  const [timeRange, setTimeRange] = useState("This Year");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Election Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="h-4 w-4 mr-2" />
            {timeRange}
          </Button>
          <Button size="sm" className="h-9">
            <FileText className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          const isUp = stat.trend === "up";
          return (
            <Card
              key={index}
              className="border-0 shadow-sm hover:shadow-md transition-shadow"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      {stat.value}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <span
                        className={cn(
                          "text-xs font-medium",
                          isUp
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400",
                        )}
                      >
                        {stat.change}
                      </span>
                      <span className="text-xs text-slate-400">
                        vs last month
                      </span>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "p-3 rounded-xl",
                      stat.color === "blue" &&
                        "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400",
                      stat.color === "green" &&
                        "bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400",
                      stat.color === "purple" &&
                        "bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400",
                      stat.color === "red" &&
                        "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400",
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Voter Registration Trend */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Voter Registration Trend
            </CardTitle>
            <CardDescription>Monthly registered voters</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={registrationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                />
                <Bar dataKey="voters" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Voter Demographics */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Voter Demographics
            </CardTitle>
            <CardDescription>Age distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={demographicsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {demographicsData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => (
                    <span className="text-sm text-slate-600">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Voter Turnout Trend */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Voter Turnout Trend
            </CardTitle>
            <CardDescription>Monthly turnout percentage</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={turnoutData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={[40, 80]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="turnout"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ fill: "#8b5cf6", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Booth Performance by Zone */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Booth Performance
            </CardTitle>
            <CardDescription>Registered vs Voted by Zone</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={boothPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="registered"
                  stackId="1"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.3}
                />
                <Area
                  type="monotone"
                  dataKey="voted"
                  stackId="1"
                  stroke="#22c55e"
                  fill="#22c55e"
                  fillOpacity={0.3}
                />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Activity */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">
                Recent Activity
              </CardTitle>
              <CardDescription>
                Latest actions across the platform
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-primary">
              View All
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0"
                >
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary flex-shrink-0">
                    {activity.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {activity.user}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {" "}
                        {activity.action}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Upcoming Events
            </CardTitle>
            <CardDescription>Next 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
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
                          : "bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400",
                      )}
                    >
                      {event.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Footer */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
            <UserCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              18,942
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active Voters
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/30">
            <UserX className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              5,905
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inactive Voters
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="p-2 rounded-lg bg-green-50 dark:bg-green-950/30">
            <Award className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              42
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completed Campaigns
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
            <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              8
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ongoing Campaigns
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
