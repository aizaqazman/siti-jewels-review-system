import { useState } from "react";
import api from "../services/api";

export default function Login() {
  const [email, setEmail] = useState("admin@sitijewels.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/api/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      if (res.data.user.must_change_password) {
        window.location.href = "/change-password";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      console.error(err);
      setError("Email or password is incorrect");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="bg-emerald-950 text-white p-10 flex flex-col justify-between">
          <div>
            <div className="text-yellow-400 text-5xl font-bold mb-6">SJ</div>

            <h1 className="text-4xl font-bold leading-tight">
              Siti Jewels <br /> Review System
            </h1>

            <p className="mt-6 text-emerald-100">
              Empowering our team through reviews, recognition and growth.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-12 text-center">
            <div>
              <div className="text-yellow-400 text-2xl">✓</div>
              <p className="font-semibold">Secure</p>
            </div>

            <div>
              <div className="text-yellow-400 text-2xl">👥</div>
              <p className="font-semibold">Teamwork</p>
            </div>

            <div>
              <div className="text-yellow-400 text-2xl">🏆</div>
              <p className="font-semibold">Excellence</p>
            </div>
          </div>
        </div>

        <div className="p-8 md:p-14 flex items-center">
          <div className="w-full">
            <div className="text-center mb-8">
              <div className="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-4xl mb-4">
                👤
              </div>

              <h2 className="text-3xl font-bold text-emerald-950">
                Welcome Back!
              </h2>

              <p className="text-gray-500 mt-2">
                Please login to your account to continue
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="font-semibold text-gray-700">Email</label>

                <input
                  type="email"
                  className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Password</label>

                <input
                  type="password"
                  className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="bg-red-100 text-red-700 p-3 rounded-lg text-sm">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-emerald-900 hover:bg-emerald-800 text-white py-3 rounded-xl font-bold transition"
              >
                Login
              </button>
            </form>

            <p className="text-center text-gray-500 text-sm mt-8">
              Need help? Contact your administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}