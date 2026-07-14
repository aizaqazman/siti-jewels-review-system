import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

export default function ReviewGallery() {
  const [reviews, setReviews] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const fetchReviews = async () => {
      const res = await api.get("/api/reviews/all");

      setReviews(res.data);
    };

    fetchReviews();
  }, []);

  const filteredReviews = reviews.filter((review) => {
    return statusFilter === "all" || review.status === statusFilter;
  });

  return (
    <Layout>
      <h1 className="text-3xl font-bold text-emerald-900">Review Gallery</h1>

      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="border px-3 py-2 rounded mt-5"
      >
        <option value="all">All Status</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </select>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5 mt-6">
        {filteredReviews.map((review) => (
          <div key={review.id} className="border rounded-xl p-4 bg-white">
            <img
              src={`${import.meta.env.VITE_API_URL}/uploads/${review.image_url}`}
              alt="Review"
              className="w-full h-48 object-cover rounded-lg cursor-pointer"
              onClick={() =>
                setSelectedImage(
                  `${import.meta.env.VITE_API_URL}/uploads/${review.image_url}`
                )
              }
            />

            <h3 className="font-bold mt-3">{review.platform}</h3>
            <p className="text-sm text-gray-600">Staff: {review.staff_name}</p>
            <p className="text-sm text-gray-600">Branch: {review.branch}</p>
            <p className="text-sm text-gray-600">Status: {review.status}</p>
          </div>
        ))}
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Preview"
            className="max-w-[90%] max-h-[90%] rounded-xl"
          />
        </div>
      )}
    </Layout>
  );
}