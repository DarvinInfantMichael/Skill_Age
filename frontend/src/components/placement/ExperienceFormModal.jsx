import { useState } from "react";
import { X, Plus, Trash2, CheckCircle, XCircle, Clock } from "lucide-react";
import { placementDriveService } from "../../services";

export default function ExperienceFormModal({
  driveId,
  companyName,
  onClose,
  onSuccess,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    jobRole: "",
    interviewDate: new Date().toISOString().split("T")[0],
    location: "",
    mode: "On-site",
    applicationProcess: "",
    overallDifficulty: "Medium",
    overallExperience: "Positive",
    duration: "",
    result: "Waiting",
    offerReceived: false,
    preparationTips: "",
    anonymous: false,
    rounds: [
      {
        roundName: "Round 1",
        roundType: "Aptitude",
        difficulty: "Medium",
        duration: "",
        description: "",
        questions: [],
      },
    ],
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRoundChange = (index, field, value) => {
    const newRounds = [...formData.rounds];
    newRounds[index][field] = value;
    setFormData((prev) => ({ ...prev, rounds: newRounds }));
  };

  const addRound = () => {
    setFormData((prev) => ({
      ...prev,
      rounds: [
        ...prev.rounds,
        {
          roundName: `Round ${prev.rounds.length + 1}`,
          roundType: "Technical",
          difficulty: "Medium",
          duration: "",
          description: "",
          questions: [],
        },
      ],
    }));
  };

  const removeRound = (index) => {
    if (formData.rounds.length === 1) return;
    const newRounds = formData.rounds.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, rounds: newRounds }));
  };

  const addQuestion = (roundIndex) => {
    const newRounds = [...formData.rounds];
    newRounds[roundIndex].questions.push({
      question: "",
      topic: "",
      difficulty: "Medium",
    });
    setFormData((prev) => ({ ...prev, rounds: newRounds }));
  };

  const handleQuestionChange = (roundIndex, qIndex, field, value) => {
    const newRounds = [...formData.rounds];
    newRounds[roundIndex].questions[qIndex][field] = value;
    setFormData((prev) => ({ ...prev, rounds: newRounds }));
  };

  const removeQuestion = (roundIndex, qIndex) => {
    const newRounds = [...formData.rounds];
    newRounds[roundIndex].questions = newRounds[roundIndex].questions.filter(
      (_, i) => i !== qIndex,
    );
    setFormData((prev) => ({ ...prev, rounds: newRounds }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await placementDriveService.submitExperience(driveId, formData);
      alert("Interview experience shared successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to submit experience");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-2xl font-bold">
            Interview Experience - {companyName}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Basic Details */}
          <section className="space-y-4">
            <h4 className="text-lg font-semibold border-b pb-2">
              Basic Details
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Job Role *
                </label>
                <input
                  type="text"
                  required
                  value={formData.jobRole}
                  onChange={(e) => handleInputChange("jobRole", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Software Engineer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Interview Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.interviewDate}
                  onChange={(e) =>
                    handleInputChange("interviewDate", e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mode</label>
                <select
                  value={formData.mode}
                  onChange={(e) => handleInputChange("mode", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="On-site">On-site</option>
                  <option value="Virtual">Virtual</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) =>
                    handleInputChange("location", e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Bangalore"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Application Process
              </label>
              <textarea
                value={formData.applicationProcess}
                onChange={(e) =>
                  handleInputChange("applicationProcess", e.target.value)
                }
                rows={2}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="How did you apply? (e.g. Referral, Career Details, On-campus)"
              />
            </div>
          </section>

          {/* Outcome & Difficulty */}
          <section className="space-y-4">
            <h4 className="text-lg font-semibold border-b pb-2">
              Outcome & Experience
            </h4>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Result *
                </label>
                <select
                  value={formData.result}
                  onChange={(e) => handleInputChange("result", e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Selected">Selected</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Waiting">Waiting</option>
                  <option value="Withdrew">Withdrew</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Overall Difficulty
                </label>
                <select
                  value={formData.overallDifficulty}
                  onChange={(e) =>
                    handleInputChange("overallDifficulty", e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Very Hard">Very Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Experience
                </label>
                <select
                  value={formData.overallExperience}
                  onChange={(e) =>
                    handleInputChange("overallExperience", e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Positive">Positive</option>
                  <option value="Neutral">Neutral</option>
                  <option value="Negative">Negative</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.offerReceived}
                  onChange={(e) =>
                    handleInputChange("offerReceived", e.target.checked)
                  }
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-sm font-medium">
                  Received Offer Letter
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.anonymous}
                  onChange={(e) =>
                    handleInputChange("anonymous", e.target.checked)
                  }
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-sm font-medium">Post Anonymously</span>
              </label>
            </div>
          </section>

          {/* Rounds */}
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="text-lg font-semibold">Interview Rounds</h4>
              <button
                type="button"
                onClick={addRound}
                className="flex items-center gap-1 text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100"
              >
                <Plus className="w-4 h-4" /> Add Round
              </button>
            </div>

            {formData.rounds.map((round, idx) => (
              <div
                key={idx}
                className="border rounded-xl p-4 bg-gray-50 relative"
              >
                <div className="absolute right-4 top-4">
                  <button
                    type="button"
                    onClick={() => removeRound(idx)}
                    className="text-gray-400 hover:text-red-500 disabled:opacity-50"
                    disabled={formData.rounds.length === 1}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <h5 className="font-semibold mb-4 text-gray-700">
                  Round {idx + 1}
                </h5>

                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Round Name
                    </label>
                    <input
                      type="text"
                      value={round.roundName}
                      onChange={(e) =>
                        handleRoundChange(idx, "roundName", e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-lg bg-white"
                      placeholder="e.g. Technical 1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Type
                    </label>
                    <select
                      value={round.roundType}
                      onChange={(e) =>
                        handleRoundChange(idx, "roundType", e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-lg bg-white"
                    >
                      <option value="Aptitude">Aptitude</option>
                      <option value="Technical">Technical</option>
                      <option value="Coding">Coding</option>
                      <option value="HR">HR</option>
                      <option value="Group Discussion">Group Discussion</option>
                      <option value="Case Study">Case Study</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Difficulty
                    </label>
                    <select
                      value={round.difficulty}
                      onChange={(e) =>
                        handleRoundChange(idx, "difficulty", e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-lg bg-white"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-medium mb-1">
                    Description
                  </label>
                  <textarea
                    value={round.description}
                    onChange={(e) =>
                      handleRoundChange(idx, "description", e.target.value)
                    }
                    rows={2}
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                    placeholder="Brief description of what happened in this round..."
                  />
                </div>

                {/* Questions */}
                <div className="bg-white rounded-lg p-3 border">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-gray-700">
                      Questions Asked
                    </p>
                    <button
                      type="button"
                      onClick={() => addQuestion(idx)}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      + Add Question
                    </button>
                  </div>

                  <div className="space-y-3">
                    {round.questions.map((q, qIdx) => (
                      <div key={qIdx} className="flex gap-2 items-start">
                        <div className="flex-1 grid md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={q.question}
                            onChange={(e) =>
                              handleQuestionChange(
                                idx,
                                qIdx,
                                "question",
                                e.target.value,
                              )
                            }
                            className="px-3 py-1.5 border rounded text-sm w-full"
                            placeholder="Question text"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={q.topic}
                              onChange={(e) =>
                                handleQuestionChange(
                                  idx,
                                  qIdx,
                                  "topic",
                                  e.target.value,
                                )
                              }
                              className="px-3 py-1.5 border rounded text-sm w-2/3"
                              placeholder="Topic (e.g. Arrays)"
                            />
                            <select
                              value={q.difficulty}
                              onChange={(e) =>
                                handleQuestionChange(
                                  idx,
                                  qIdx,
                                  "difficulty",
                                  e.target.value,
                                )
                              }
                              className="px-2 py-1.5 border rounded text-sm w-1/3"
                            >
                              <option value="Easy">Easy</option>
                              <option value="Medium">Medium</option>
                              <option value="Hard">Hard</option>
                            </select>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeQuestion(idx, qIdx)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {round.questions.length === 0 && (
                      <p className="text-xs text-gray-500 italic text-center py-2">
                        No questions added yet
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Preparation Tips */}
          <section>
            <label className="block text-sm font-semibold mb-2">
              Preparation Tips
            </label>
            <textarea
              value={formData.preparationTips}
              onChange={(e) =>
                handleInputChange("preparationTips", e.target.value)
              }
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="What resources did you use? Any advice for preparation?"
            />
          </section>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4 sticky bottom-0 bg-white border-t -mx-6 px-6 py-4">
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary flex-1"
            >
              {submitting ? "Submitting..." : "Submit Experience"}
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
