import { useState, useEffect } from "react";
import { X, Plus, Trash2, XCircle } from "lucide-react";
import { recruiterService } from "../../../services/recruiterService";
import { institutionService } from "../../../services";

const INITIAL_FORM = {
  jobTitle: "",
  jobDescription: "",
  jobType: "Full-time",
  workMode: "On-site",
  applicationDeadline: "",
  visibility: "public",
  targetInstitution: "",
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
};

export default function PostJobModal({ onClose, onSuccess, editData }) {
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    if (editData) {
      setFormData({
        jobTitle: editData.jobTitle || "",
        jobDescription: editData.jobDescription || "",
        jobType: editData.jobType || "Full-time",
        workMode: editData.workMode || "On-site",
        applicationDeadline: editData.applicationDeadline
          ? new Date(editData.applicationDeadline).toISOString().split("T")[0]
          : "",
        visibility: editData.visibility || "public",
        targetInstitution: editData.targetInstitution || editData.institution || "",
        salary: editData.salary || { min: "", max: "", currency: "INR" },
        locations: editData.locations?.length ? editData.locations : [""],
        eligibilityCriteria: editData.eligibilityCriteria || {
          minCGPA: 0,
          maxBacklogs: 0,
          allowedBranches: [],
          skills: [],
        },
        selectionRounds: editData.selectionRounds?.length
          ? editData.selectionRounds
          : [{ name: "", description: "", duration: "" }],
        benefits: editData.benefits?.length ? editData.benefits : [""],
      });
    }
  }, [editData]);

  const [institutions, setInstitutions] = useState([]);

  useEffect(() => {
    const fetchInstitutions = async () => {
      try {
        const res = await institutionService.getAll();
        if (res.data && res.data.data) {
          setInstitutions(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch institutions", err);
      }
    };
    fetchInstitutions();
  }, []);

  const set = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const setNested = (parent, field, value) =>
    setFormData((prev) => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value },
    }));

  const setArr = (field, idx, value) => {
    const arr = [...formData[field]];
    arr[idx] = value;
    set(field, arr);
  };

  const addArr = (field, init = "") =>
    set(field, [...formData[field], init]);

  const removeArr = (field, idx) =>
    set(field, formData[field].filter((_, i) => i !== idx));

  const setRound = (idx, field, value) => {
    const rounds = [...formData.selectionRounds];
    rounds[idx] = { ...rounds[idx], [field]: value };
    set("selectionRounds", rounds);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editData) {
        // update via recruiter jobs endpoint (PUT not yet wired — use postJob for now)
        await recruiterService.postJob({ ...formData, _id: editData._id });
      } else {
        await recruiterService.postJob(formData);
      }
      onSuccess();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save job posting");
      setSubmitting(false);
    }
  };

  const isStep1Valid =
    formData.jobTitle &&
    formData.jobDescription &&
    formData.applicationDeadline &&
    (formData.visibility === "public" || formData.targetInstitution);

  const isInternship = formData.jobType === "Internship";

  return (
    <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            {editData ? "Edit Posting" : "Post a Job / Internship"}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Step {step} of 3
          </p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 px-6 py-3 border-b bg-gray-50 text-xs font-medium text-gray-500">
        {["Basic Info", "Eligibility", "Selection Process"].map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            {i > 0 && <div className={`h-px w-10 ${step > i ? "bg-blue-500" : "bg-gray-300"}`} />}
            <span className={`flex items-center gap-1.5 ${step >= i + 1 ? "text-blue-600" : ""}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center border text-xs ${step >= i + 1 ? "bg-blue-600 text-white border-blue-600" : "border-gray-300"}`}>
                {i + 1}
              </span>
              {label}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* ── Step 1: Basic Info ── */}
        {step === 1 && (
          <div className="space-y-4">
            {/* Visibility toggle — key new feature */}
            <div className="p-4 rounded-lg border border-blue-100 bg-blue-50">
              <p className="text-sm font-semibold text-slate-700 mb-2">Who can see this posting?</p>
              <div className="flex gap-3">
                <label className={`flex-1 flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${formData.visibility === "public" ? "border-blue-500 bg-white shadow-sm" : "border-gray-200 bg-white"}`}>
                  <input
                    type="radio"
                    name="visibility"
                    value="public"
                    checked={formData.visibility === "public"}
                    onChange={() => set("visibility", "public")}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-800">Public</p>
                    <p className="text-xs text-slate-500">All students on the platform can see and apply</p>
                  </div>
                </label>
                <label className={`flex-1 flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${formData.visibility === "campus" ? "border-blue-500 bg-white shadow-sm" : "border-gray-200 bg-white"}`}>
                  <input
                    type="radio"
                    name="visibility"
                    value="campus"
                    checked={formData.visibility === "campus"}
                    onChange={() => set("visibility", "campus")}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-800">Campus Drive</p>
                    <p className="text-xs text-slate-500">Only students of a specific institution see this</p>
                  </div>
                </label>
              </div>
              
              {formData.visibility === "campus" && (
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Select Institution *</label>
                  <select
                    required
                    value={formData.targetInstitution}
                    onChange={(e) => set("targetInstitution", e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm bg-white"
                  >
                    <option value="">Select a college/institution...</option>
                    {institutions.map(inst => (
                      <option key={inst._id} value={inst._id}>{inst.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  value={formData.jobTitle}
                  onChange={(e) => set("jobTitle", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="e.g. Software Engineer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type *</label>
                <select
                  value={formData.jobType}
                  onChange={(e) => set("jobType", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="Full-time">Full-time Job</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                  <option value="Part-time">Part-time</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Work Mode</label>
                <select
                  value={formData.workMode}
                  onChange={(e) => set("workMode", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="On-site">On-site</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Application Deadline *</label>
                <input
                  type="date"
                  required
                  value={formData.applicationDeadline}
                  onChange={(e) => set("applicationDeadline", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Job Description *</label>
              <textarea
                required
                value={formData.jobDescription}
                onChange={(e) => set("jobDescription", e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border rounded-lg text-sm"
                placeholder="Describe the role, responsibilities, and requirements..."
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  {isInternship ? "Min Stipend" : "Min Salary"}
                </label>
                <input
                  type="number"
                  value={formData.salary.min}
                  onChange={(e) => setNested("salary", "min", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {isInternship ? "Max Stipend" : "Max Salary"}
                </label>
                <input
                  type="number"
                  value={formData.salary.max}
                  onChange={(e) => setNested("salary", "max", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Currency</label>
                <select
                  value={formData.salary.currency}
                  onChange={(e) => setNested("salary", "currency", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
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
                <button type="button" onClick={() => addArr("locations")} className="text-xs text-blue-600">+ Add</button>
              </div>
              <div className="space-y-2">
                {formData.locations.map((loc, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={loc}
                      onChange={(e) => setArr("locations", idx, e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-lg text-sm"
                      placeholder="e.g. Bangalore"
                    />
                    {formData.locations.length > 1 && (
                      <button type="button" onClick={() => removeArr("locations", idx)} className="text-red-400 hover:text-red-600">
                        <XCircle className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: Eligibility ── */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Minimum CGPA</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={formData.eligibilityCriteria.minCGPA}
                  onChange={(e) => setNested("eligibilityCriteria", "minCGPA", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Max Backlogs Allowed</label>
                <input
                  type="number"
                  min="0"
                  value={formData.eligibilityCriteria.maxBacklogs}
                  onChange={(e) => setNested("eligibilityCriteria", "maxBacklogs", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Allowed Branches (comma separated)</label>
              <input
                type="text"
                placeholder="e.g. CSE, ECE, IT — leave empty for all"
                defaultValue={formData.eligibilityCriteria.allowedBranches?.join(", ")}
                onChange={(e) =>
                  setNested("eligibilityCriteria", "allowedBranches",
                    e.target.value.split(",").map((s) => s.trim()).filter(Boolean))
                }
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Required Skills (comma separated)</label>
              <input
                type="text"
                placeholder="e.g. Java, Python, React"
                defaultValue={formData.eligibilityCriteria.skills?.join(", ")}
                onChange={(e) =>
                  setNested("eligibilityCriteria", "skills",
                    e.target.value.split(",").map((s) => s.trim()).filter(Boolean))
                }
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>
        )}

        {/* ── Step 3: Selection Process ── */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-sm">Selection Rounds</h4>
                <button
                  type="button"
                  onClick={() => set("selectionRounds", [...formData.selectionRounds, { name: "", description: "", duration: "" }])}
                  className="text-xs text-blue-600 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Round
                </button>
              </div>
              <div className="space-y-3">
                {formData.selectionRounds.map((round, idx) => (
                  <div key={idx} className="border p-4 rounded-lg bg-gray-50 relative">
                    <button
                      type="button"
                      onClick={() => set("selectionRounds", formData.selectionRounds.filter((_, i) => i !== idx))}
                      className="absolute right-3 top-3 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid md:grid-cols-2 gap-3 mb-2">
                      <div>
                        <label className="block text-xs font-medium mb-1">Round Name</label>
                        <input
                          type="text"
                          value={round.name}
                          onChange={(e) => setRound(idx, "name", e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                          placeholder="e.g. Aptitude Test"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Duration</label>
                        <input
                          type="text"
                          value={round.duration}
                          onChange={(e) => setRound(idx, "duration", e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                          placeholder="e.g. 60 mins"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Description</label>
                      <input
                        type="text"
                        value={round.description}
                        onChange={(e) => setRound(idx, "description", e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg text-sm"
                        placeholder="Brief description..."
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium">Benefits & Perks</label>
                <button type="button" onClick={() => addArr("benefits")} className="text-xs text-blue-600">+ Add</button>
              </div>
              <div className="space-y-2">
                {formData.benefits.map((benefit, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={benefit}
                      onChange={(e) => setArr("benefits", idx, e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-lg text-sm"
                      placeholder="e.g. Health Insurance"
                    />
                    {formData.benefits.length > 1 && (
                      <button type="button" onClick={() => removeArr("benefits", idx)} className="text-red-400 hover:text-red-600">
                        <XCircle className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-5 border-t">
          {step > 1 ? (
            <button type="button" onClick={() => setStep(step - 1)} className="btn btn-secondary">
              Back
            </button>
          ) : (
            <div />
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              disabled={!isStep1Valid}
              className="btn btn-primary"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary bg-green-600 hover:bg-green-700 text-white"
            >
              {submitting ? "Saving..." : editData ? "Update Posting" : "Post Job"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
