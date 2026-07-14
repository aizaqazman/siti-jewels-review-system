import { useState } from "react";
import api from "../services/api";

export default function ChangePassword() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert("Password does not match");
      return;
    }

    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    try {
      await api.patch("/api/auth/change-password", {
        user_id: user.id,
        new_password: newPassword,
      });

      const updatedUser = {
        ...user,
        must_change_password: false,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));

      alert("Password changed successfully");
      window.location.href = "/dashboard";
    } catch (error) {
      alert(error.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <div className="min-h-screen bg-emerald-950 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-8">
        <h1 className="text-3xl font-bold text-emerald-900">
          Change Password
        </h1>

        <p className="text-gray-500 mt-2">
          Please change your temporary password before continuing.
        </p>

        <form onSubmit={handleChangePassword} className="mt-8 space-y-5">
          <div>
            <label className="font-semibold text-gray-700">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full mt-2 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              required
            />
          </div>

          <div>
            <label className="font-semibold text-gray-700">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full mt-2 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-900 text-white py-3 rounded-xl font-bold"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}