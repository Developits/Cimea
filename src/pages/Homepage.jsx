import { useState } from "react";
import CryptoJS from "crypto-js";
import { PDFDocument } from "pdf-lib";

const Homepage = () => {
  // MAIN FORM STATE
  const [formData, setFormData] = useState({
    certificateType: "",
    verificationType: "",
    referenceId: "",
    holderName: "",
    dateOfBirth: "",
    qualificationName: "",
    awardingYear: "",
    educationCountry: "",
    awardingInstitution: "",
    institutionStatus: "",
    teachingInstitution: "",
    qualificationType: "",
    majorSpecialization: "",
    classificationLevel: "",
    duration: "",
    evaluationNotes: "",
    submittedAt: "",
  });

  // STATE
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  // INPUT HANDLER
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  // GET REQUIRED FIELDS BASED ON SELECTION
  const getRequiredFields = () => {
    const { certificateType, verificationType } = formData;

    // BASE REQUIRED FIELDS (ALL FORMS)
    let required = [
      "certificateType",
      "verificationType",
      "referenceId",
      "holderName",
      "dateOfBirth",
      "qualificationName",
      "awardingYear",
      "educationCountry",
      "awardingInstitution",
      "institutionStatus",
      "teachingInstitution",
      "qualificationType",
      "submittedAt",
    ];

    // ADD CONDITIONAL REQUIRED FIELDS
    if (certificateType === "Bachelor") {
      if (verificationType === "Comparability") {
        required = [...required, "classificationLevel", "evaluationNotes"];
      }
    }

    if (certificateType === "Masters") {
      required = [...required, "majorSpecialization", "duration"];
      if (verificationType === "Comparability") {
        required = [...required, "classificationLevel", "evaluationNotes"];
      }
    }

    return required;
  };

  // FORM SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // VALIDATE SELECTIONS FIRST
    if (!formData.certificateType || !formData.verificationType) {
      setError("Error: Select Certificate Type and Verification Type!");
      return;
    }

    // GET DYNAMIC REQUIRED FIELDS & VALIDATE
    const requiredFields = getRequiredFields();
    const emptyFields = requiredFields.filter((field) => !formData[field]);
    if (emptyFields.length > 0) {
      setError(`Error: Fill all required fields: ${emptyFields.join(", ")}`);
      return;
    }

    try {
      // BUILD SUBMISSION DATA
      const submissionData = {
        certificateType: formData.certificateType,
        verificationType: formData.verificationType,
        referenceId: formData.referenceId,
        holderName: formData.holderName,
        dateOfBirth: formData.dateOfBirth,
        qualificationName: formData.qualificationName,
        majorSpecialization: formData.majorSpecialization || "N/A",
        awardingYear: formData.awardingYear,
        educationCountry: formData.educationCountry,
        awardingInstitution: formData.awardingInstitution,
        institutionStatus: formData.institutionStatus,
        teachingInstitution: formData.teachingInstitution,
        qualificationType: formData.qualificationType,
        classificationLevel: formData.classificationLevel || "N/A",
        duration: formData.duration || "N/A",
        evaluationNotes: formData.evaluationNotes || "N/A",
        submittedAt: formData.submittedAt,
      };

      // SAVE & RESET
      const res = await fetch("/certificates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "API error");
      }

      // Combine form data + backend response for modal
      const fullData = { ...submissionData, ...result };

      setSubmittedData(fullData);

      setFormData({
        certificateType: "",
        verificationType: "",
        referenceId: "",
        holderName: "",
        dateOfBirth: "",
        qualificationName: "",
        majorSpecialization: "",
        awardingYear: "",
        educationCountry: "",
        awardingInstitution: "",
        institutionStatus: "",
        teachingInstitution: "",
        qualificationType: "",
        classificationLevel: "",
        duration: "",
        evaluationNotes: "",
        submittedAt: "",
      });

      setShowModal(true);
    } catch (err) {
      setError(`Submission Error: ${err.message}`);
      console.error(err);
    }
  };

  // CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setSubmittedData(null);
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gray-50 rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Certificate Verification System
          </h2>

          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* MAIN SELECTION DROPDOWNS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Certificate Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="certificateType"
                  value={formData.certificateType}
                  onChange={handleChange}
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Select Type</option>
                  <option value="Bachelor">Bachelor</option>
                  <option value="Masters">Masters</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Verification Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="verificationType"
                  value={formData.verificationType}
                  onChange={handleChange}
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Select Type</option>
                  <option value="Comparability">Comparability</option>
                  <option value="Verification">Verification</option>
                </select>
              </div>
            </div>

            {/* DYNAMIC FORM FIELDS (ONLY SHOW IF SELECTIONS MADE) */}
            {formData.certificateType && formData.verificationType && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                {/* COMMON FIELDS (ALL FORMS) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reference ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="referenceId"
                    value={formData.referenceId}
                    onChange={handleChange}
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name of the holder <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="holderName"
                    value={formData.holderName}
                    onChange={handleChange}
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of birth (DD/MM/YYYY){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    placeholder="15/05/2000"
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name of the qualification{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="qualificationName"
                    value={formData.qualificationName}
                    onChange={handleChange}
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                {/* ONLY SHOW FOR MASTERS */}
                {formData.certificateType === "Masters" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Major / Specialization{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="majorSpecialization"
                      value={formData.majorSpecialization}
                      onChange={handleChange}
                      className="w-full text-black px-3 py-2 border rounded-md"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Awarding year <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="awardingYear"
                    value={formData.awardingYear}
                    onChange={handleChange}
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country of the Education System{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="educationCountry"
                    value={formData.educationCountry}
                    onChange={handleChange}
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Awarding institution <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="awardingInstitution"
                    value={formData.awardingInstitution}
                    onChange={handleChange}
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status of the institution{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="institutionStatus"
                    value={formData.institutionStatus}
                    onChange={handleChange}
                    placeholder="Recognized"
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Teaching institution <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="teachingInstitution"
                    value={formData.teachingInstitution}
                    onChange={handleChange}
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type of qualification{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="qualificationType"
                    value={formData.qualificationType}
                    onChange={handleChange}
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>

                {/* ONLY SHOW FOR MASTERS */}
                {formData.certificateType === "Masters" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Duration <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="2 years"
                      className="w-full text-black px-3 py-2 border rounded-md"
                      required
                    />
                  </div>
                )}

                {/* ONLY SHOW FOR COMPARABILITY (BOTH BACHELOR + MASTERS) */}
                {formData.verificationType === "Comparability" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Classification / Level{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="classificationLevel"
                        value={formData.classificationLevel}
                        onChange={handleChange}
                        placeholder="First Class"
                        className="w-full text-black px-3 py-2 border rounded-md"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Evaluation notes <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="evaluationNotes"
                        value={formData.evaluationNotes}
                        onChange={handleChange}
                        className="w-full text-black px-3 py-2 border rounded-md"
                        required
                      />
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    submittedAt (DD/MM/YYYY){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="submittedAt"
                    value={formData.submittedAt}
                    onChange={handleChange}
                    placeholder="15/05/2000"
                    className="w-full text-black px-3 py-2 border rounded-md"
                    required
                  />
                </div>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Submit & Download Modified PDF
            </button>
          </form>
        </div>
      </div>

      {/* SUCCESS MODAL WITH FULL SUBMISSION DATA */}
      {showModal && submittedData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-green-600">
                ✅ Submission Successful!
              </h3>
            </div>
            <div className="relative bg-gray-100 p-4 rounded-md overflow-x-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                {JSON.stringify(submittedData, null, 2)}
              </pre>
              <button
                onClick={() =>
                  navigator.clipboard.writeText(
                    JSON.stringify(submittedData, null, 2),
                  )
                }
                className="absolute top-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded hover:bg-blue-700"
              >
                Copy
              </button>
            </div>
            <div className="mt-6 text-right">
              <button
                onClick={closeModal}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Homepage;
