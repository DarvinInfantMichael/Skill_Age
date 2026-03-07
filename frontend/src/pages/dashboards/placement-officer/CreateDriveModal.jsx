import { useState } from "react";
import { X, Plus, Trash2, CheckCircle, XCircle } from "lucide-react";
import { placementDriveService } from "../../../services";

export default function CreateDriveModal({ onClose, onSuccess, onSubmit }) {
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: "",
    jobTitle: "",
    jobDescription: "",
    jobType: "Full-time",
    workMode: "On-site",
    applicationDeadline: "",
    salary: { min: "", max: "", currency: "INR" },
    locations: [""],
    eligibilityCriteria: {
      minCGPA: 0,
      maxBacklogs: 0,
      allowedBranches: [],
      skills: [],
    },
    selectionRounds: [{ name: "", description: "", duration: "" }],
    benefits: [""],
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNestedInputChange = (parent, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value },
    }));
  };

  const handleArrayChange = (field, index, value) => {
    const newArray = [...formData[field]];
    newArray[index] = value;
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };

  const addArrayItem = (field, initialValue = "") => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], initialValue],
    }));
  };

  const removeArrayItem = (field, index) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };

  const handleRoundChange = (index, field, value) => {
    const newRounds = [...formData.selectionRounds];
    newRounds[index][field] = value;
    setFormData((prev) => ({ ...prev, selectionRounds: newRounds }));
  };

  const addRound = () => {
    setFormData((prev) => ({
      ...prev,
      selectionRounds: [
        ...prev.selectionRounds,
        { name: "", description: "", duration: "" },
      ],
    }));
  };

  const removeRound = (index) => {
    const newRounds = formData.selectionRounds.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, selectionRounds: newRounds }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (onSubmit) {
        await onSubmit(formData);
      } else {
        await placementDriveService.createDrive(formData);
      }
      alert("Placement drive created successfully!");
      onSuccess();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create drive");
      setSubmitting(false);
    }
  };

  const isValidStep1 =
    formData.companyName && formData.jobTitle && formData.applicationDeadline;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-2xl font-bold">Create New Placement Drive</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-gray-50 px-6 py-3 border-b flex justify-between items-center text-sm font-medium text-gray-500">
          <div
            className={`flex items-center gap-2 ${step >= 1 ? "text-blue-600" : ""}`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center border ${step >= 1 ? "bg-blue-600 text-white border-blue-600" : "border-gray-300"}`}
            >
              1
            </span>
            Basic Info
          </div>
          <div
            className={`h-px w-16 bg-gray-300 ${step >= 2 ? "bg-blue-600" : ""}`}
          />
          <div
            className={`flex items-center gap-2 ${step >= 2 ? "text-blue-600" : ""}`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center border ${step >= 2 ? "bg-blue-600 text-white border-blue-600" : "border-gray-300"}`}
            >
              2
            </span>
            Eligibility
          </div>
          <div
            className={`h-px w-16 bg-gray-300 ${step >= 3 ? "bg-blue-600" : ""}`}
          />
          <div
            className={`flex items-center gap-2 ${step >= 3 ? "text-blue-600" : ""}`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center border ${step >= 3 ? "bg-blue-600 text-white border-blue-600" : "border-gray-300"}`}
            >
              3
            </span>
            Selection Process
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) =>
                      handleInputChange("companyName", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.jobTitle}
                    onChange={(e) =>
                      handleInputChange("jobTitle", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Job Type
                  </label>
                  <select
                    value={formData.jobType}
                    onChange={(e) =>
                      handleInputChange("jobType", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Work Mode
                  </label>
                  <select
                    value={formData.workMode}
                    onChange={(e) =>
                      handleInputChange("workMode", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="On-site">On-site</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Application Deadline *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.applicationDeadline}
                    onChange={(e) =>
                      handleInputChange("applicationDeadline", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Job Description
                </label>
                <textarea
                  value={formData.jobDescription}
                  onChange={(e) =>
                    handleInputChange("jobDescription", e.target.value)
                  }
                  rows={4}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Min Salary
                  </label>
                  <input
                    type="number"
                    value={formData.salary.min}
                    onChange={(e) =>
                      handleNestedInputChange("salary", "min", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Max Salary
                  </label>
                  <input
                    type="number"
                    value={formData.salary.max}
                    onChange={(e) =>
                      handleNestedInputChange("salary", "max", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Currency
                  </label>
                  <select
                    value={formData.salary.currency}
                    onChange={(e) =>
                      handleNestedInputChange(
                        "salary",
                        "currency",
                        e.target.value,
                      )
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium">Locations</label>
                  <button
                    type="button"
                    onClick={() => addArrayItem("locations")}
                    className="text-sm text-blue-600"
                  >
                    + Add
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.locations.map((loc, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={loc}
                        onChange={(e) =>
                          handleArrayChange("locations", idx, e.target.value)
                        }
                        className="flex-1 px-3 py-2 border rounded-lg"
                        placeholder="e.g. Bangalore"
                      />
                      {formData.locations.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayItem("locations", idx)}
                          className="text-red-500"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Minimum CGPA
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={formData.eligibilityCriteria.minCGPA}
                    onChange={(e) =>
                      handleNestedInputChange(
                        "eligibilityCriteria",
                        "minCGPA",
                        e.target.value,
                      )
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Max Backlogs Allowed
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.eligibilityCriteria.maxBacklogs}
                    onChange={(e) =>
                      handleNestedInputChange(
                        "eligibilityCriteria",
                        "maxBacklogs",
                        e.target.value,
                      )
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Allowed Branches (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. CSE, ECE, IT"
                  onChange={(e) =>
                    handleNestedInputChange(
                      "eligibilityCriteria",
                      "allowedBranches",
                      e.target.value.split(",").map((s) => s.trim()),
                    )
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Leave empty for all branches
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Required Skills (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Java, Python, React"
                  onChange={(e) =>
                    handleNestedInputChange(
                      "eligibilityCriteria",
                      "skills",
                      e.target.value.split(",").map((s) => s.trim()),
                    )
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold">Selection Rounds</h4>
                  <button
                    type="button"
                    onClick={addRound}
                    className="text-sm text-blue-600 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add Round
                  </button>
                </div>
                <div className="space-y-4">
                  {formData.selectionRounds.map((round, idx) => (
                    <div
                      key={idx}
                      className="border p-4 rounded-lg relative bg-gray-50"
                    >
                      <button
                        type="button"
                        onClick={() => removeRound(idx)}
                        className="absolute right-4 top-4 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>

                      <div className="grid md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Round Name
                          </label>
                          <input
                            type="text"
                            value={round.name}
                            onChange={(e) =>
                              handleRoundChange(idx, "name", e.target.value)
                            }
                            className="w-full px-3 py-2 border rounded-lg"
                            placeholder="e.g. Aptitude"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Duration
                          </label>
                          <input
                            type="text"
                            value={round.duration}
                            onChange={(e) =>
                              handleRoundChange(idx, "duration", e.target.value)
                            }
                            className="w-full px-3 py-2 border rounded-lg"
                            placeholder="e.g. 60 mins"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Description
                        </label>
                        <input
                          type="text"
                          value={round.description}
                          onChange={(e) =>
                            handleRoundChange(
                              idx,
                              "description",
                              e.target.value,
                            )
                          }
                          className="w-full px-3 py-2 border rounded-lg"
                          placeholder="Brief description..."
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium">
                    Benefits & Perks
                  </label>
                  <button
                    type="button"
                    onClick={() => addArrayItem("benefits")}
                    className="text-sm text-blue-600"
                  >
                    + Add
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={benefit}
                        onChange={(e) =>
                          handleArrayChange("benefits", idx, e.target.value)
                        }
                        className="flex-1 px-3 py-2 border rounded-lg"
                        placeholder="e.g. Health Insurance"
                      />
                      {formData.benefits.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayItem("benefits", idx)}
                          className="text-red-500"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6 border-t mt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="btn btn-secondary"
              >
                Back
              </button>
            ) : (
              <div></div>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={!isValidStep1}
                className="btn btn-primary"
              >
                Next Step
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary bg-green-600 hover:bg-green-700 text-white"
              >
                {submitting ? "Creating Drive..." : "Create Drive"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
