import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard, Users, Briefcase, Building2, MessageSquare, BarChart2,
  TrendingUp, Award, Target, Download,
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { placementDriveService, userService } from "../../../services";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/placement-officer" },
  { icon: Users, label: "Students", path: "/dashboard/placement-officer/students" },
  { icon: Briefcase, label: "Placement Drives", path: "/dashboard/placement-officer/drives" },
  { icon: Building2, label: "Companies", path: "/dashboard/placement-officer/companies" },
  { icon: BarChart2, label: "Analytics", path: "/dashboard/placement-officer/analytics" },
  { icon: MessageSquare, label: "AI Assistant", path: "/dashboard/placement-officer/assistant" },
];

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export default function PlacementAnalytics() {
  const [drives, setDrives] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      placementDriveService.getInstitutionDrives().catch(() => ({ data: { data: [] } })),
      userService.getStudents().catch(() => ({ data: { data: [] } })),
    ]).then(([drivesRes, studentsRes]) => {
      setDrives(drivesRes.data.data || []);
      setStudents(studentsRes.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  // Compute analytics
  const totalDrives = drives.length;
  const activeDrives = drives.filter((d) => d.status === "Active").length;
  const totalApplications = drives.reduce((s, d) => s + (d.stats?.totalApplications || 0), 0);
  const totalSelected = drives.reduce((s, d) => s + (d.stats?.selected || 0), 0);
  const placementRate = students.length > 0 ? Math.round((totalSelected / students.length) * 100) : 0;
  const avgCTC = drives
    .filter((d) => d.compensation?.ctcMax)
    .reduce((s, d, _, arr) => s + (d.compensation?.ctcMax || 0) / arr.length, 0);

  // Monthly trend
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthlyMap = {};
  drives.forEach((d) => {
    const month = monthNames[new Date(d.createdAt || d.driveDate).getMonth()];
    if (!monthlyMap[month]) monthlyMap[month] = { drives: 0, applications: 0, selected: 0 };
    monthlyMap[month].drives++;
    monthlyMap[month].applications += d.stats?.totalApplications || 0;
    monthlyMap[month].selected += d.stats?.selected || 0;
  });
  const trendData = Object.entries(monthlyMap).map(([month, v]) => ({ month, ...v }));

  // Company breakdown
  const companyMap = {};
  drives.forEach((d) => {
    if (!companyMap[d.companyName]) companyMap[d.companyName] = { applications: 0, selected: 0 };
    companyMap[d.companyName].applications += d.stats?.totalApplications || 0;
    companyMap[d.companyName].selected += d.stats?.selected || 0;
  });
  const companyData = Object.entries(companyMap)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.applications - a.applications)
    .slice(0, 8);

  // Job type distribution
  const jobTypeMap = {};
  drives.forEach((d) => {
    const t = d.jobType || "Full-time";
    jobTypeMap[t] = (jobTypeMap[t] || 0) + 1;
  });
  const jobTypeData = Object.entries(jobTypeMap).map(([name, value]) => ({ name, value }));

  // Department-wise students
  const deptMap = {};
  students.forEach((s) => {
    if (s.department) deptMap[s.department] = (deptMap[s.department] || 0) + 1;
  });
  const deptData = Object.entries(deptMap)
    .map(([dept, count]) => ({ dept: dept.length > 15 ? dept.slice(0, 15) + "…" : dept, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Application status funnel
  const statusMap = {};
  drives.forEach((d) => {
    const stats = d.stats || {};
    ["totalApplications", "shortlisted", "selected", "rejected"].forEach((k) => {
      statusMap[k] = (statusMap[k] || 0) + (stats[k] || 0);
    });
  });
  const funnelData = [
    { stage: "Applied", count: statusMap.totalApplications || 0 },
    { stage: "Shortlisted", count: statusMap.shortlisted || 0 },
    { stage: "Selected", count: statusMap.selected || 0 },
  ].filter((d) => d.count > 0);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />
      <div className="dashboard-content">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">Placement Analytics</h1>
            <p className="text-sm text-slate-400">Comprehensive placement performance insights</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading analytics…</p>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { label: "Placement Rate", value: `${placementRate}%`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
                { label: "Total Drives", value: totalDrives, icon: Briefcase, color: "text-indigo-600", bg: "bg-indigo-50" },
                { label: "Total Applications", value: totalApplications, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
                { label: "Students Selected", value: totalSelected, icon: Award, color: "text-amber-600", bg: "bg-amber-50" },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            {/* Monthly Trend */}
            <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
              <h3 className="text-sm font-semibold text-slate-800 mb-4">Monthly Placement Trend</h3>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="applications" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name="Applications" />
                    <Line type="monotone" dataKey="selected" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Selected" />
                    <Line type="monotone" dataKey="drives" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} name="Drives" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-slate-400 text-sm">No drive data yet</div>
              )}
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-6">
              {/* Company-wise Applications */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Top Companies by Applications</h3>
                {companyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={companyData} layout="vertical" barSize={16}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={90} />
                      <Tooltip />
                      <Bar dataKey="applications" fill="#6366f1" radius={[0, 4, 4, 0]} name="Applications" />
                      <Bar dataKey="selected" fill="#10b981" radius={[0, 4, 4, 0]} name="Selected" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-slate-400 text-sm">No company data yet</div>
                )}
              </div>

              {/* Application Funnel */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Application Funnel</h3>
                {funnelData.length > 0 ? (
                  <div className="space-y-4 mt-6">
                    {funnelData.map((stage, i) => {
                      const maxCount = funnelData[0].count || 1;
                      const pct = Math.round((stage.count / maxCount) * 100);
                      const colors = ["bg-indigo-500", "bg-amber-500", "bg-emerald-500"];
                      return (
                        <div key={stage.stage}>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="font-medium text-slate-700">{stage.stage}</span>
                            <span className="text-slate-500">{stage.count} ({pct}%)</span>
                          </div>
                          <div className="h-8 bg-gray-100 rounded-lg overflow-hidden">
                            <div
                              className={`h-full ${colors[i]} rounded-lg flex items-center justify-end pr-3 transition-all duration-700`}
                              style={{ width: `${pct}%` }}
                            >
                              <span className="text-white text-xs font-bold">{stage.count}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400 text-sm">No application data yet</div>
                )}
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Job Type Distribution */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Drive Type Distribution</h3>
                {jobTypeData.length > 0 ? (
                  <div className="flex items-center gap-6">
                    <ResponsiveContainer width="50%" height={180}>
                      <PieChart>
                        <Pie data={jobTypeData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                          {jobTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2">
                      {jobTypeData.map((item, i) => (
                        <div key={item.name} className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-slate-600">{item.name}</span>
                          <span className="font-semibold text-slate-800 ml-auto">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400 text-sm">No data yet</div>
                )}
              </div>

              {/* Department-wise Students */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Students by Department</h3>
                {deptData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={deptData} barSize={28}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="dept" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Students" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-slate-400 text-sm">No department data yet</div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
