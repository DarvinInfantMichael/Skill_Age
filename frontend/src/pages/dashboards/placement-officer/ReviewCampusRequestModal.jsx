import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { placementDriveService, departmentService } from "../../../services";

export default function ReviewCampusRequestModal({ drive, onClose, onSuccess }) {
  const [action, setAction] = useState("approve"); // 'approve' or 'reject'
  const [note, setNote] = useState("");
  const [departments, setDepartments] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await departmentService.getAll();
        if (res.data && res.data.data) {
          setDepartments(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch departments", err);
      }
    };
    fetchDepartments();
  }, []);

  const handleDepartmentToggle = (deptName) => {
    setSelectedDepartments((prev) =>
      prev.includes(deptName)
        ? prev.filter((d) => d !== deptName)
        : [...prev, deptName]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await placementDriveService.reviewCampusDriveRequest(drive._id, {
        action,
        note,
        targetDepartments: action === "approve" ? selectedDepartments : [],
      });
      onSuccess();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to review request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl max-w-lg w-full shadow-xl">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="text-lg font-bold">Review Campus Drive Request</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <p className="text-sm font-semibold mb-1">Company: {drive.companyName}</p>
            <p className="text-sm text-gray-600 mb-2">Job Title: {drive.jobTitle}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Action</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-white"
            >
              <option value="approve">Approve</option>
              <option value="reject">Reject</option>
            </select>
          </div>

          {action === "approve" && (
            <div>
              <label className="block text-sm font-medium mb-1">Target Departments (Optional)</label>
              <p className="text-xs text-gray-500 mb-2">Select the departments that should see this drive. Leave all unselected to make it visible to all departments.</p>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border p-3 rounded-lg">
                {departments.map((dept) => (
                  <label key={dept._id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedDepartments.includes(dept.name)}
                      onChange={() => handleDepartmentToggle(dept.name)}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">{dept.name}</span>
                  </label>
                ))}
                {departments.length === 0 && <p className="text-xs text-gray-500">No departments found.</p>}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Note / Reason</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder={action === "reject" ? "Reason for rejection..." : "Any notes (optional)..."}
              rows={3}
              required={action === "reject"}
            />
          </div>

          <div className="flex justify-end pt-4 gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`btn ${action === "approve" ? "btn-primary bg-green-600 hover:bg-green-700 text-white" : "btn-primary bg-red-600 hover:bg-red-700 text-white"}`}
            >
              {submitting ? "Submitting..." : action === "approve" ? "Approve Drive" : "Reject Drive"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
