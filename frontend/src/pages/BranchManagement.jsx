import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

export default function BranchManagement() {
  const [branches, setBranches] = useState([]);
  const [name, setName] = useState("");

  useEffect(() => {
    const loadBranches = async () => {
      try {
        const res = await api.get("/api/branches");

        setBranches(res.data);
      } catch (error) {
        console.error("Failed to load branches:", error);
      }
    };

    loadBranches();
  }, []);

  const refreshBranches = async () => {
    try {
      const res = await api.get("/api/branches");

      setBranches(res.data);
    } catch (error) {
      console.error("Failed to refresh branches:", error);
    }
  };

  const createBranch = async (e) => {
    e.preventDefault();

    try {
      await api.post("/api/branches", { name });

      setName("");
      await refreshBranches();
      alert("Branch added successfully");
    } catch (error) {
      console.error("Failed to add branch:", error);
      alert(error.response?.data?.message || "Failed to add branch");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/api/branches/${id}/status`, { status });

      await refreshBranches();
    } catch (error) {
      console.error("Failed to update branch status:", error);
      alert(error.response?.data?.message || "Failed to update branch status");
    }
  };

  const getStatusStyle = (status) => {
    if (status === "active") return "bg-green-100 text-green-700";
    return "bg-red-100 text-red-700";
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-emerald-900">
          Branch Management
        </h1>
        <p className="text-gray-500 mt-1">
          Add new branches and manage active or inactive branch status.
        </p>
      </div>

      <form
        onSubmit={createBranch}
        className="border rounded-2xl bg-white p-6 shadow-sm mb-8"
      >
        <h2 className="text-xl font-bold text-emerald-900 mb-5">
          Add New Branch
        </h2>

        <div className="flex flex-col md:flex-row gap-4">
          <input
            placeholder="Branch name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border rounded-xl px-4 py-3 w-full md:max-w-md"
          />

          <button
            type="submit"
            className="bg-emerald-900 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Add Branch
          </button>
        </div>
      </form>

      {branches.length === 0 ? (
        <div className="border rounded-xl p-8 text-center text-gray-500">
          No branches found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {branches.map((branch) => (
            <div
              key={branch.id}
              className="border rounded-2xl bg-white p-6 shadow-sm"
            >
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h3 className="text-xl font-bold text-emerald-900">
                    {branch.name}
                  </h3>
                  <p className="text-sm text-gray-500">Siti Jewels Branch</p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                    branch.status
                  )}`}
                >
                  {branch.status}
                </span>
              </div>

              <button
                onClick={() =>
                  updateStatus(
                    branch.id,
                    branch.status === "active" ? "inactive" : "active"
                  )
                }
                className={
                  branch.status === "active"
                    ? "mt-5 w-full bg-red-100 text-red-700 py-2 rounded-lg font-semibold"
                    : "mt-5 w-full bg-green-100 text-green-700 py-2 rounded-lg font-semibold"
                }
              >
                {branch.status === "active" ? "Disable Branch" : "Activate Branch"}
              </button>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}