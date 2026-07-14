import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

export default function HallOfFame() {
  const [records, setRecords] = useState([]);

  const fetchHallOfFame = async () => {
    try {
      const res = await api.get("/api/hall-of-fame");

      setRecords(res.data);
    } catch (error) {
      console.error("Failed to load Hall Of Fame:", error);
    }
  };

  const generateCurrentMonth = async () => {
    try {
      const now = new Date();

      await api.post("/api/hall-of-fame/generate", {
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });

      alert("Hall Of Fame generated successfully");

      await fetchHallOfFame();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Failed to generate Hall Of Fame"
      );
    }
  };

  useEffect(() => {
    const loadHallOfFame = async () => {
      await fetchHallOfFame();
    };

    loadHallOfFame();

  }, []);

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-emerald-900">
          🏆 Hall Of Fame
        </h1>

        <button
          onClick={generateCurrentMonth}
          className="bg-yellow-500 hover:bg-yellow-400 text-emerald-950 px-5 py-2 rounded-lg font-semibold"
        >
          Generate Current Month
        </button>
      </div>

      {records.length === 0 ? (
        <div className="bg-white border rounded-xl p-6 text-center">
          No Hall Of Fame records yet.
        </div>
      ) : (
        <div className="grid gap-6">
          {records.map((record) => (
            <div
              key={record.id}
              className="bg-white border rounded-2xl shadow-sm p-6"
            >
              <h2 className="text-2xl font-bold text-emerald-900">
                {record.month}/{record.year}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
                <div className="bg-yellow-100 p-5 rounded-xl">
                  <h3 className="font-bold text-xl mb-3">
                    🥇 Staff Champion
                  </h3>

                  <p className="font-semibold text-lg">
                    {record.staff_name || "-"}
                  </p>

                  <p>
                    Branch: {record.staff_branch || "-"}
                  </p>

                  <p>
                    Reviews: {record.staff_approved_reviews || 0}
                  </p>

                  <p>
                    Incentive: RM {record.staff_incentive || 0}
                  </p>
                </div>

                <div className="bg-emerald-100 p-5 rounded-xl">
                  <h3 className="font-bold text-xl mb-3">
                    🏢 Branch Champion
                  </h3>

                  <p className="font-semibold text-lg">
                    {record.branch_name || "-"}
                  </p>

                  <p>
                    Reviews: {record.branch_approved_reviews || 0}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}