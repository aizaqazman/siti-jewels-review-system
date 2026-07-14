import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import toast from "react-hot-toast";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [stats, setStats] = useState(null);
  const [incentive, setIncentive] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [champions, setChampions] = useState(null);
  const [loading, setLoading] = useState(true);

  const exportExcel = async () => {
    try {
      const res = await api.get("/api/reviews/export/incentive", {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", "siti-jewels-incentive-report.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Export failed");
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);

      try {
        const [statsRes, incentiveRes, analyticsRes, championsRes] =
          await Promise.all([
            api.get("/api/reviews/stats"),
            api.get("/api/reviews/incentive"),
            api.get("/api/reviews/dashboard-analytics"),
            api.get("/api/reviews/champions"),
          ]);

        setStats(statsRes.data);
        setIncentive(incentiveRes.data);
        setAnalytics(analyticsRes.data);
        setChampions(championsRes.data);
      } catch (error) {
        console.error("Failed to load dashboard:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <Loading text="Loading dashboard..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="text-3xl font-bold text-emerald-900">
        Siti Jewels Review System
      </h1>

      <p className="text-gray-600 mt-2">
        Welcome, {user?.name} | {user?.role} | {user?.branch}
      </p>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-8">
          <div className="bg-emerald-900 text-white p-6 rounded-xl">
            <h2 className="text-3xl font-bold">{stats.total_reviews}</h2>
            <p>Total Reviews</p>
          </div>

          <div className="bg-yellow-500 text-emerald-950 p-6 rounded-xl">
            <h2 className="text-3xl font-bold">{stats.pending_reviews}</h2>
            <p>Pending</p>
          </div>

          <div className="bg-green-100 text-emerald-900 p-6 rounded-xl">
            <h2 className="text-3xl font-bold">{stats.approved_reviews}</h2>
            <p>Approved</p>
          </div>

          <div className="bg-red-100 text-red-800 p-6 rounded-xl">
            <h2 className="text-3xl font-bold">{stats.rejected_reviews}</h2>
            <p>Rejected</p>
          </div>
        </div>
      )}

      {analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
          <div className="border rounded-xl p-5">
            <h2 className="font-bold text-emerald-900 mb-4">Review Status</h2>

            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={analytics.statusStats}
                  dataKey="count"
                  nameKey="status"
                  outerRadius={90}
                  label
                >
                  {analytics.statusStats.map((_, index) => (
                    <Cell key={index} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="border rounded-xl p-5">
            <h2 className="font-bold text-emerald-900 mb-4">Top Branch</h2>

            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.branchStats}>
                <XAxis dataKey="branch" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="border rounded-xl p-5">
            <h2 className="font-bold text-emerald-900 mb-4">Monthly Trend</h2>

            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.monthlyStats}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line dataKey="count" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {champions && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
          <div className="bg-yellow-500 text-emerald-950 rounded-xl p-6">
            <h2 className="text-xl font-bold">🏆 Staff Champion</h2>
            <h3 className="text-3xl font-bold mt-3">
              {champions.staffChampion?.name || "No winner yet"}
            </h3>
            <p>{champions.staffChampion?.branch}</p>
            <p>
              {champions.staffChampion?.approved_reviews || 0} Approved Reviews
            </p>
          </div>

          <div className="bg-emerald-900 text-white rounded-xl p-6">
            <h2 className="text-xl font-bold">🏢 Branch Champion</h2>
            <h3 className="text-3xl font-bold mt-3">
              {champions.branchChampion?.branch || "No winner yet"}
            </h3>
            <p>
              {champions.branchChampion?.approved_reviews || 0} Approved Reviews
            </p>
          </div>
        </div>
      )}

      <h2 className="text-2xl font-bold text-emerald-900 mt-10">
        Incentive This Month
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-4">
        {incentive.map((item) => (
          <div key={item.id} className="border rounded-xl p-5">
            <h3 className="font-bold text-lg">{item.name}</h3>
            <p>Branch: {item.branch}</p>
            <p>Approved Reviews: {item.approved_reviews}</p>
            <h2 className="text-2xl font-bold text-emerald-900">
              RM {item.incentive_amount}
            </h2>
          </div>
        ))}
      </div>

      {user?.role === "admin" && (
        <button
          onClick={exportExcel}
          className="mt-6 bg-yellow-500 text-emerald-950 px-5 py-2 rounded-lg font-semibold"
        >
          Export Incentive Excel
        </button>
      )}
    </Layout>
  );
}