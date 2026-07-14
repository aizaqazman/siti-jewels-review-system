import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import toast from "react-hot-toast";

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await api.get("/api/reviews/my-reviews");

        setReviews(res.data);
      } catch (error) {
        console.error("Failed to load reviews:", error);
        toast.error("Failed to load reviews")
      } finally {
        setLoading(false);
      }
    };;

    fetchReviews();
  }, []);

  const getStatusStyle = (status) => {
    if (status === "approved") {
      return "bg-green-100 text-green-700";
    }

    if (status === "rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  if (loading) {
    return (
      <Layout>
        <Loading text="Loading reviews..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">My Reviews</h1>
          <p className="text-gray-500 mt-1">
            Track your submitted reviews and approval status.
          </p>
        </div>

        <button
          onClick={() => (window.location.href = "/upload-review")}
          className="bg-emerald-900 text-white px-5 py-2 rounded-lg font-semibold"
        >
          Upload New Review
        </button>
      </div>

      {reviews.length === 0 ? (
        <div className="border rounded-xl p-8 text-center text-gray-500">
          No reviews submitted yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="border rounded-2xl bg-white shadow-sm overflow-hidden"
            >
              {review.image_url && (
                <img
                  src={`${import.meta.env.VITE_API_URL}/uploads/${review.image_url}`}
                  alt="Review Screenshot"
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
                    <span className="font-semibold">Customer:</span>{" "}
                    {review.customer_name || "-"}
                  </p>

                  <p>
                    <span className="font-semibold">Rating:</span> ⭐{" "}
                    {review.rating || "-"}
                  </p>

                  <p>
                    <span className="font-semibold">Date:</span>{" "}
                    {review.review_date
                      ? new Date(review.review_date).toLocaleDateString()
                      : "-"}
                  </p>

                  {review.reject_reason && (
                    <p className="text-red-600">
                      <span className="font-semibold">Reject Reason:</span>{" "}
                      {review.reject_reason}
                    </p>
                  )}
                </div>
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