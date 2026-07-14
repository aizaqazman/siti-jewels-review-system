import { useRef, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";
import toast from "react-hot-toast";

export default function UploadReview() {
  const [platform, setPlatform] = useState("");
  const [reviewDate, setReviewDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState("");
  const [reviewLink, setReviewLink] = useState("");
  const [remark, setRemark] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);


  const handleImageChange = (e) => {
    const file = e.target.files[0];

    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      toast.error("Please upload a review screenshot");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("platform", platform);
      formData.append("review_date", reviewDate);
      formData.append("customer_name", customerName);
      formData.append("rating", rating);
      formData.append("review_link", reviewLink);
      formData.append("remark", remark);
      formData.append("image", image);

      await api.post("/api/reviews/upload", formData);

      toast.success("Review submitted successfully");

      setPlatform("");
      setReviewDate("");
      setCustomerName("");
      setRating("");
      setReviewLink("");
      setRemark("");
      setImage(null);
      setPreview(null);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold text-emerald-900">
          Upload Customer Review
        </h1>
        <p className="text-gray-500 mt-2">
          Submit customer review screenshot for approval and incentive tracking.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="font-semibold text-gray-700">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              required
              className="mt-2 w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="">Select Platform</option>
              <option>Google Review</option>
              <option>Facebook</option>
              <option>TikTok</option>
              <option>Instagram</option>
              <option>Threads</option>
              <option>WhatsApp</option>
              <option>Others</option>
            </select>
          </div>

          <div>
            <label className="font-semibold text-gray-700">Review Date</label>
            <input
              type="date"
              value={reviewDate}
              onChange={(e) => setReviewDate(e.target.value)}
              required
              className="mt-2 w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label className="font-semibold text-gray-700">Customer Name</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name"
              className="mt-2 w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label className="font-semibold text-gray-700">Rating</label>
            <input
              type="number"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              placeholder="Rating 1 - 5"
              className="mt-2 w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label className="font-semibold text-gray-700">Review Link</label>
            <input
              type="text"
              value={reviewLink}
              onChange={(e) => setReviewLink(e.target.value)}
              placeholder="Paste review link if available"
              className="mt-2 w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label className="font-semibold text-gray-700">Remark</label>
            <textarea
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Optional remark"
              rows="4"
              className="mt-2 w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label className="font-semibold text-gray-700">
              Review Screenshot
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              required
              className="mt-2 w-full border rounded-xl px-4 py-3"
            />

            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-4 w-full max-h-80 object-contain border rounded-xl"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-900 hover:bg-emerald-800 disabled:bg-gray-400 text-white px-6 py-3 rounded-xl font-semibold"
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>
    </Layout>
  );
}