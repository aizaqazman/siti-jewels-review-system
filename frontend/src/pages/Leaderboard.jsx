import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

export default function Leaderboard() {
  const [staff, setStaff] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get("/api/reviews/leaderboard");

        setStaff(res.data.staff || []);
        setBranches(res.data.branches || []);
      } catch (error) {
        console.error("Failed to load leaderboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const medal = (index) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return `#${index + 1}`;
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading leaderboard...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-emerald-900">
          Leaderboard This Month
        </h1>
        <p className="text-gray-500 mt-1">
          Top performing staff and branches based on approved reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="border rounded-2xl p-6 bg-white shadow-sm">
          <h2 className="text-2xl font-bold text-emerald-900 mb-5">
            🏆 Top Staff
          </h2>

          {staff.length === 0 ? (
            <p className="text-gray-500">No staff ranking yet.</p>
          ) : (
            <div className="space-y-4">
              {staff.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between border rounded-xl p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-3xl w-12 text-center">
                      {medal(index)}
                    </div>

                    <div>
                      <h3 className="font-bold text-lg">
                        {item.name || "Unknown Staff"}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {item.branch || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <h3 className="text-2xl font-bold text-emerald-900">
                      {item.approved_reviews}
                    </h3>
                    <p className="text-sm text-gray-500">Approved</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border rounded-2xl p-6 bg-white shadow-sm">
          <h2 className="text-2xl font-bold text-emerald-900 mb-5">
            🏢 Top Branch
          </h2>

          {branches.length === 0 ? (
            <p className="text-gray-500">No branch ranking yet.</p>
          ) : (
            <div className="space-y-4">
              {branches.map((item, index) => (
                <div
                  key={`${item.branch}-${index}`}
                  className="flex items-center justify-between border rounded-xl p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-3xl w-12 text-center">
                      {medal(index)}
                    </div>

                    <div>
                      <h3 className="font-bold text-lg">
                        {item.branch || "Unknown Branch"}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Monthly performance
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <h3 className="text-2xl font-bold text-emerald-900">
                      {item.approved_reviews}
                    </h3>
                    <p className="text-sm text-gray-500">Approved</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}