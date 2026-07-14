import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get("/api/staff/audit-logs");

        setLogs(res.data);
      } catch (error) {
        console.error("Failed to load audit logs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const getActionStyle = (action) => {
    if (action.includes("APPROVE")) return "bg-green-100 text-green-700";
    if (action.includes("REJECT")) return "bg-red-100 text-red-700";
    if (action.includes("RESET")) return "bg-yellow-100 text-yellow-700";
    return "bg-emerald-100 text-emerald-700";
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading audit logs...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-emerald-900">Audit Logs</h1>
        <p className="text-gray-500 mt-1">
          Track important admin actions inside the system.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="border rounded-xl p-8 text-center text-gray-500">
          No audit logs found.
        </div>
      ) : (
        <div className="space-y-4">
          {logs.map((log) => (
            <div
              key={log.id}
              className="border rounded-2xl bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <span
                  className={`w-fit px-3 py-1 rounded-full text-xs font-semibold ${getActionStyle(
                    log.action
                  )}`}
                >
                  {log.action}
                </span>

                <p className="text-sm text-gray-500">
                  {new Date(log.created_at).toLocaleString()}
                </p>
              </div>

              <h3 className="font-bold text-emerald-900 mt-4">
                {log.user_name || "Unknown User"}
              </h3>

              <p className="text-gray-700 mt-1">{log.description}</p>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}