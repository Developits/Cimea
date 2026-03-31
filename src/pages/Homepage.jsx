import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { useNavigate } from "react-router-dom";

const Homepage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("admin"));
  const navigate = useNavigate();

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
    <div className="min-h-screen p-4 md:p-8 relative">
      {/* Logout Button - Top Right */}
      {isLoggedIn && (
        <div className="absolute top-4 right-4 z-50">
          <button
            onClick={() => {
              // THIS IS THE FIX: Remove login status
              localStorage.removeItem("admin");
              setIsLoggedIn(false);
              navigate("/login", { replace: true });
            }}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 text-sm font-medium"
          >
            Logout
          </button>
        </div>
      )}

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

                {/* ONLY SHOW FOR BACHELOR */}
                {formData.certificateType === "Bachelor" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Teaching institution{" "}
                      <span className="text-red-500">*</span>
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
                )}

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
                    submittedAt (DD/MM/YYYY HH:MM){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="submittedAt"
                    value={formData.submittedAt}
                    onChange={handleChange}
                    placeholder="15/05/2000 17:30"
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

      {showModal && submittedData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-green-600 text-center mb-4">
              ✅ Submission Successful
            </h3>

            {/* Hash ID with Copy */}
            <div className="mb-4">
              <p className="font-semibold text-black mb-1">Hashed ID:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={submittedData.hashedId}
                  readOnly
                  className="flex-1 p-2 bg-gray-100 text-black rounded border text-xs"
                />
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(submittedData.hashedId)
                  }
                  className="bg-blue-600 text-white px-3 py-2 rounded text-xs"
                >
                  Copy
                </button>
              </div>
            </div>

            {/* Verification Link with Copy */}
            <div className="mb-6">
              <p className="font-semibold text-gray-700 mb-1">
                Verification Link:
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={submittedData.verifyUrl}
                  readOnly
                  className="flex-1 p-2 bg-gray-100 text-black rounded border text-xs"
                />
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(submittedData.verifyUrl)
                  }
                  className="bg-blue-600 text-white px-3 py-2 rounded text-xs"
                >
                  Copy
                </button>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={closeModal}
                className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white max-w-4xl mx-auto rounded-lg shadow-md p-6 mt-8 border">
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          Embed Hash into PDF & Download
        </h3>

        <div className="space-y-4">
          {/* Hash Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Paste Hashed ID
            </label>
            <input
              type="text"
              id="pdfHash"
              placeholder="Paste generated hash here"
              className="w-full px-3 py-2 border rounded-md text-black"
            />
          </div>

          {/* PDF Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Upload Original PDF
            </label>
            <input
              type="file"
              id="pdfFile"
              accept=".pdf"
              className="w-full text-black px-3 py-2 border rounded-md"
            />
          </div>

          {/* Generate & Download Button */}
          <button
            onClick={async () => {
              const hash = document.getElementById("pdfHash").value;
              const file = document.getElementById("pdfFile").files?.[0];

              if (!hash || !file) {
                alert("Please paste hash and upload PDF first!");
                return;
              }

              try {
                // Load PDF with pdf-lib
                const arrayBuffer = await file.arrayBuffer();
                const pdfDoc = await PDFDocument.load(arrayBuffer);

                // Embed hash into PDF Subject metadata
                pdfDoc.setSubject(hash);

                // Save modified PDF
                const pdfBytes = await pdfDoc.save();
                const blob = new Blob([pdfBytes], { type: "application/pdf" });

                // Download file
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = "Modified_Certificate.pdf";
                link.click();
              } catch (err) {
                console.error(err);
                alert("Failed to process PDF");
              }
            }}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 transition-colors"
          >
            Embed Hash & Download Modified PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default Homepage;
