import { useState } from "react";

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const menuItems = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Upload Review", path: "/upload-review" },
    { label: "My Reviews", path: "/my-reviews" },
  ];

  const adminItems = [
    { label: "Admin Reviews", path: "/admin/reviews" },
    { label: "Review Gallery", path: "/review-gallery" },
    { label: "Leaderboard", path: "/leaderboard" },
    { label: "Staff Management", path: "/staff-management" },
    { label: "Branch Management", path: "/branch-management" },
    { label: "Audit Logs", path: "/audit-logs" },
    { label: "Hall Of Fame", path: "/hall-of-fame" },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="md:hidden bg-emerald-900 text-white flex justify-between items-center p-4">
        <h1 className="text-xl font-bold text-yellow-400">Siti Jewels</h1>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="bg-yellow-500 text-emerald-950 px-3 py-1 rounded font-bold"
        >
          ☰
        </button>
      </div>

      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="flex">
        <aside
          className={`
            fixed md:static top-0 left-0 z-40
            w-64 min-h-screen bg-emerald-900 text-white p-5
            transform transition-transform duration-300
            ${menuOpen ? "translate-x-0" : "-translate-x-full"}
            md:translate-x-0
          `}
        >
          <h1 className="text-2xl font-bold text-yellow-400 mb-8">
            Siti Jewels
          </h1>

          <nav className="space-y-3">
            {menuItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                className="block hover:text-yellow-400"
              >
                {item.label}
              </a>
            ))}

            {user?.role === "admin" && (
              <>
                <div className="border-t border-emerald-700 my-4" />

                {adminItems.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    className="block hover:text-yellow-400"
                  >
                    {item.label}
                  </a>
                ))}
              </>
            )}
          </nav>

          <button
            onClick={logout}
            className="mt-10 bg-yellow-500 text-emerald-950 px-4 py-2 rounded font-semibold"
          >
            Logout
          </button>
        </aside>

        <main className="flex-1 p-4 md:p-8 md:ml-0">
          <div className="bg-white rounded-xl shadow p-4 md:p-6 overflow-x-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}