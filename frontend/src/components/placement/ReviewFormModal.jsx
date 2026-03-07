import { useState } from "react";
import { Star, X } from "lucide-react";
import { placementDriveService } from "../../services";

export default function ReviewFormModal({
  driveId,
  companyName,
  onClose,
  onSuccess,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    ratings: {
      overall: 0,
      workCulture: 0,
      compensation: 0,
      careerGrowth: 0,
      workLifeBalance: 0,
      interviewExperience: 0,
    },
    title: "",
    pros: "",
    cons: "",
    advice: "",
    gotOffer: false,
    accepted: false,
  });

  const handleRatingChange = (category, value) => {
    setFormData((prev) => ({
      ...prev,
      ratings: {
        ...prev.ratings,
        [category]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.ratings.overall === 0) {
      alert("Please provide an overall rating");
      return;
    }

    try {
      setSubmitting(true);
      await placementDriveService.submitReview(driveId, formData);
      alert("Review submitted successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h3 className="text-2xl font-bold">Review {companyName}</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Overall Rating */}
          <div>
            <label className="block text-sm font-semibold mb-3">
              Overall Rating *
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleRatingChange("overall", rating)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-10 h-10 ${
                      rating <= formData.ratings.overall
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-3 text-2xl font-bold text-gray-700">
                {formData.ratings.overall > 0
                  ? formData.ratings.overall.toFixed(1)
                  : "-"}
              </span>
            </div>
          </div>

          {/* Detailed Ratings */}
          <div className="grid md:grid-cols-2 gap-4">
            <RatingInput
              label="Work Culture"
              value={formData.ratings.workCulture}
              onChange={(val) => handleRatingChange("workCulture", val)}
            />
            <RatingInput
              label="Compensation & Benefits"
              value={formData.ratings.compensation}
              onChange={(val) => handleRatingChange("compensation", val)}
            />
            <RatingInput
              label="Career Growth"
              value={formData.ratings.careerGrowth}
              onChange={(val) => handleRatingChange("careerGrowth", val)}
            />
            <RatingInput
              label="Work-Life Balance"
              value={formData.ratings.workLifeBalance}
              onChange={(val) => handleRatingChange("workLifeBalance", val)}
            />
            <RatingInput
              label="Interview Experience"
              value={formData.ratings.interviewExperience}
              onChange={(val) => handleRatingChange("interviewExperience", val)}
              className="md:col-span-2"
            />
          </div>

          {/* Review Title */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Review Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Great place to start your career"
            />
          </div>

          {/* Pros */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              What did you like? (Pros)
            </label>
            <textarea
              value={formData.pros}
              onChange={(e) =>
                setFormData({ ...formData, pros: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Describe the positive aspects..."
            />
          </div>

          {/* Cons */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              What could be improved? (Cons)
            </label>
            <textarea
              value={formData.cons}
              onChange={(e) =>
                setFormData({ ...formData, cons: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Describe areas for improvement..."
            />
          </div>

          {/* Advice */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Advice for Future Candidates
            </label>
            <textarea
              value={formData.advice}
              onChange={(e) =>
                setFormData({ ...formData, advice: e.target.value })
              }
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Tips and advice for those applying..."
            />
          </div>

          {/* Offer Status */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="gotOffer"
                checked={formData.gotOffer}
                onChange={(e) =>
                  setFormData({ ...formData, gotOffer: e.target.checked })
                }
                className="w-4 h-4"
              />
              <label htmlFor="gotOffer" className="text-sm font-medium">
                I received an offer
              </label>
            </div>

            {formData.gotOffer && (
              <div className="flex items-center gap-3 ml-7">
                <input
                  type="checkbox"
                  id="accepted"
                  checked={formData.accepted}
                  onChange={(e) =>
                    setFormData({ ...formData, accepted: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <label htmlFor="accepted" className="text-sm font-medium">
                  I accepted the offer
                </label>
              </div>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4 sticky bottom-0 bg-white border-t -mx-6 px-6 py-4">
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary flex-1"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RatingInput({ label, value, onChange, className = "" }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => onChange(rating)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`w-6 h-6 ${
                rating <= value
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
        {value > 0 && (
          <span className="ml-2 text-sm font-semibold text-gray-700">
            {value}
          </span>
        )}
      </div>
    </div>
  );
}
