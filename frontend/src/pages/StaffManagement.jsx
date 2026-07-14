import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import toast from "react-hot-toast";

export default function StaffManagement() {
  const [staff, setStaff] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [branch, setBranch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaff = async () => {
      setLoading(true);
      try {
          const res = await api.get("/api/staff");

        setStaff(res.data);
      } catch (error) {
        console.error("Failed to load staff:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, []);

  const refreshStaff = async () => {
    try {
      const res = await api.get("/api/staff");

      setStaff(res.data);
    } catch (error) {
      console.error("Failed to refresh staff:", error);
    }
  };

  const createStaff = async (e) => {
    e.preventDefault();

    try {
      await api.post("/api/staff", { name, email, password, branch });

      setName("");
      setEmail("");
      setPassword("");
      setBranch("");

      await refreshStaff();
      toast.success("Staff added successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add staff");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/api/staff/${id}/status`,{ 
        status, 
      });

      toast.success("Staff status updated");

      await refreshStaff();
    } catch (error) {
      toast.error(error.response?.data?.message || 
        "Failed to update status"
      );
    }
  };

  const updateBranch = async (id) => {
    const newBranch = prompt("Enter new branch:");

    if (!newBranch) return;

    try {
      await api.patch(`/api/staff/${id}/branch`,{ 
        branch: newBranch, 
      });

      toast.success("Branch updated successfully");
      await refreshStaff();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update branch");
    }
  };

  const resetPassword = async (id) => {
    const newPassword = prompt("Enter new password:");

    if (!newPassword) return;

    try {
      await api.patch(`/api/staff/${id}/reset-password`,{ 
        password: newPassword,
      });

    toast.success("Password reset successful");

    await refreshStaff();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password")
    } 
  };

  const getStatusStyle = (status) => {
    if (status === "active") return "bg-green-100 text-green-700";
    return "bg-red-100 text-red-700";
  };

  if (loading) {
    return (
      <Layout>
        <Loading text="Loading staff..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-emerald-900">
          Staff Management
        </h1>
        <p className="text-gray-500 mt-1">
          Add staff, manage branches, reset passwords and activate or disable accounts.
        </p>
      </div>

      <form
        onSubmit={createStaff}
        className="border rounded-2xl bg-white p-6 shadow-sm mb-8"
      >
        <h2 className="text-xl font-bold text-emerald-900 mb-5">
          Add New Staff
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <input
            placeholder="Staff Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border rounded-xl px-4 py-3"
          />

          <input
            type="email"
            placeholder="Staff Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="border rounded-xl px-4 py-3"
          />

          <input
            type="password"
            placeholder="Temporary Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="border rounded-xl px-4 py-3"
          />

          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            required
            className="border rounded-xl px-4 py-3"
          >
            <option value="">Select Branch</option>
            <option value="Wangsa Maju">Wangsa Maju</option>
            <option value="Cheras">Cheras</option>
            <option value="Shah Alam">Shah Alam</option>
            <option value="Meru Ipoh">Meru Ipoh</option>
            <option value="Gelang Patah">Gelang Patah</option>
            <option value="Bangi">Bangi</option>
            <option value="HQ">HQ</option>
          </select>
        </div>

        <button
          type="submit"
          className="mt-5 bg-emerald-900 text-white px-6 py-3 rounded-xl font-semibold"
        >
          Add Staff
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {staff.map((user) => (
          <div
            key={user.id}
            className="border rounded-2xl bg-white p-6 shadow-sm"
          >
            <div className="flex justify-between items-start gap-3">
              <div>
                <h3 className="text-xl font-bold text-emerald-900">
                  {user.name}
                </h3>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                  user.status
                )}`}
              >
                {user.status}
              </span>
            </div>

            <div className="mt-5 space-y-2 text-sm">
              <p>
                <span className="font-semibold">Role:</span> {user.role}
              </p>
              <p>
                <span className="font-semibold">Branch:</span> {user.branch}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 mt-5">
              <button
                onClick={() => updateBranch(user.id)}
                className="border border-emerald-900 text-emerald-900 py-2 rounded-lg font-semibold"
              >
                Change Branch
              </button>

              <button
                onClick={() => resetPassword(user.id)}
                className="border border-yellow-500 text-yellow-700 py-2 rounded-lg font-semibold"
              >
                Reset Password
              </button>

              {user.status === "active" ? (
                <button
                  onClick={() => updateStatus(user.id, "inactive")}
                  className="bg-red-100 text-red-700 py-2 rounded-lg font-semibold"
                >
                  Disable
                </button>
              ) : (
                <button
                  onClick={() => updateStatus(user.id, "active")}
                  className="bg-green-100 text-green-700 py-2 rounded-lg font-semibold"
                >
                  Activate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}