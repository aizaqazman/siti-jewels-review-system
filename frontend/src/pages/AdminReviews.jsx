import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await api.get("/api/reviews/all");

        setReviews(res.data);
      } catch (error) {
        console.error("Failed to load reviews:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  const refreshReviews = async () => {
    try { 
      const res = await api.get("/api/reviews/all");

      setReviews(res.data);
    } catch (error) {
      console.error("Failed to refresh reviews:", error);
    }
  };

  const approveReview = async (id) => {
    await api.patch(`/api/reviews/${id}/approve`);

    await refreshReviews();
  };

  const rejectReview = async (id) => {
    const reason = prompt("Reason for rejection:");
    if (!reason) return;

    await api.patch(`/api/reviews/${id}/reject`,{ 
      reject_reason: reason 
    });

    await refreshReviews();
  };

  const getStatusStyle = (status) => {
    if (status === "approved") return "bg-green-100 text-green-700";
    if (status === "rejected") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  };

  const filteredReviews = reviews.filter((review) => {
    const keyword = search.toLowerCase();

    const matchStatus =
      statusFilter === "all" || review.status === statusFilter;

    const matchSearch =
      review.staff_name?.toLowerCase().includes(keyword) ||
      review.branch?.toLowerCase().includes(keyword) ||
      review.customer_name?.toLowerCase().includes(keyword) ||
      review.platform?.toLowerCase().includes(keyword);

    return matchStatus && matchSearch;
  });

  if (loading) {
    return (
      <Layout>
        <p>Loading reviews...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">
            Admin Review Approval
          </h1>
          <p className="text-gray-500 mt-1">
            Review, approve or reject customer review submissions.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="Search staff, branch, customer, platform..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-xl px-4 py-3 w-full md:w-80"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border rounded-xl px-4 py-3"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <p className="text-sm text-gray-500 mb-5">
        Total Showing: {filteredReviews.length}
      </p>

      {filteredReviews.length === 0 ? (
        <div className="border rounded-xl p-8 text-center text-gray-500">
          No reviews found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredReviews.map((review) => (
            <div
              key={review.id}
              className="border rounded-2xl bg-white shadow-sm overflow-hidden"
            >
              {review.image_url && (
                <img
                  src={`${import.meta.env.VITE_API_URL}/uploads/${review.image_url}`}
                  alt="Review"
                  className="w-full h-56 object-cover cursor-pointer"
                  onClick={() =>
                    setSelectedImage(
                      `${import.meta.env.VITE_API_URL}/uploads/${review.image_url}`
                    )
                  }
                />
              )}

              <div className="p-5">
                <div className="flex justify-between items-start gap-3">
                  <h3 className="font-bold text-lg text-emerald-900">
                    {review.platform}
                  </h3>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                      review.status
                    )}`}
                  >
                    {review.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm text-gray-700">
                  <p>
                    <span className="font-semibold">Staff:</span>{" "}
                    {review.staff_name || "-"}
                  </p>

                  <p>
                    <span className="font-semibold">Branch:</span>{" "}
                    {review.branch || "-"}
                  </p>

                  <p>
                    <span className="font-semibold">Customer:</span>{" "}
                    {review.customer_name || "-"}
                  </p>

                  <p>
                    <span className="font-semibold">Rating:</span> ⭐{" "}
                    {review.rating || "-"}
                  </p>

                  {review.reject_reason && (
                    <p className="text-red-600">
                      <span className="font-semibold">Reject Reason:</span>{" "}
                      {review.reject_reason}
                    </p>
                  )}
                </div>

                {review.status === "pending" && (
                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={() => approveReview(review.id)}
                      className="flex-1 bg-emerald-900 text-white py-2 rounded-lg font-semibold"
                    >
                      Approve
                    </button>

                    <button
                      onClick={() => rejectReview(review.id)}
                      className="flex-1 bg-red-100 text-red-700 py-2 rounded-lg font-semibold"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Preview"
            className="max-w-full max-h-full rounded-xl"
          />
        </div>
      )}
    </Layout>
  );
}