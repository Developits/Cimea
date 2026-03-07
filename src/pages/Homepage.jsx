import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import CryptoJS from "crypto-js";
import { PDFDocument } from "pdf-lib"; // Only standard import
import { saveAs } from "file-saver";
import certificates from "../data/certificates.json";

const Homepage = () => {
  // Form state
  const [formData, setFormData] = useState({
    referenceId: "",
    studentName: "",
    dateOfBirth: "",
    course: "",
    major: "",
    year: "",
    country: "",
    institution: "",
    sti: "",
    qualification: "",
    duration: "",
    key: "",
    pdfFile: null,
  });

  // Error/verification state
  const [error, setError] = useState("");
  const [verificationResult, setVerificationResult] = useState("");
  const [verificationInputs, setVerificationInputs] = useState({
    verifyPdf: null,
    verifyId: "",
    verifyKey: "",
  });

  // Basic input handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  // PDF upload validation (submission form)
  const handlePdfUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate PDF type and size (5MB = 5 * 1024 * 1024 = 5242880 bytes)
    if (file.type !== "application/pdf") {
      setError("Error: Only PDF files are allowed!");
      setFormData((prev) => ({ ...prev, pdfFile: null }));
      return;
    }
    if (file.size > 5242880) {
      setError("Error: PDF size must be less than 5MB!");
      setFormData((prev) => ({ ...prev, pdfFile: null }));
      return;
    }

    setFormData((prev) => ({ ...prev, pdfFile: file }));
    setError("");
  };

  // Verification input handlers
  const handleVerificationChange = (e) => {
    const { name, value } = e.target;
    setVerificationInputs((prev) => ({ ...prev, [name]: value }));
    setVerificationResult("");
  };

  const handleVerifyPdfUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVerificationInputs((prev) => ({ ...prev, verifyPdf: file }));
      setVerificationResult("");
    }
  };

  // SHA-256 Hashing Function (core logic)
  const generateHash = (id, key) => {
    const inputString = `${key}-${id}`;
    return CryptoJS.SHA256(inputString).toString(CryptoJS.enc.Hex);
  };

  // ✅ PDF Processing (Uses pdf-lib's STANDARD setSubject method)
  const processPdf = async (pdfFile, hashedId) => {
    try {
      // Read PDF file as ArrayBuffer (browser-compatible)
      const arrayBuffer = await pdfFile.arrayBuffer();
      // Load PDF with pdf-lib (standard method)
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      // ✅ Use STANDARD metadata field (Subject) to store hashed ID
      // This is the documented, stable way (no custom metadata hacks)
      pdfDoc.setSubject(hashedId);

      // Optional: Add other metadata for clarity (as per your reference)
      pdfDoc.setAuthor(formData.studentName);
      pdfDoc.setTitle(`Student_${formData.referenceId}`);

      // Save modified PDF (standard method)
      const modifiedPdfBytes = await pdfDoc.save();
      const modifiedPdfBlob = new Blob([modifiedPdfBytes], {
        type: "application/pdf",
      });

      // Download the modified PDF (file-saver)
      const downloadFileName = `${formData.studentName.replace(
        /\s+/g,
        "_"
      )}_modified.pdf`;
      saveAs(modifiedPdfBlob, downloadFileName);

      return true;
    } catch (err) {
      setError(`PDF Processing Error: ${err.message}`);
      console.error("Full PDF Error:", err);
      return false;
    }
  };

  // ✅ PDF Verification (Uses pdf-lib's STANDARD getSubject method)
  const handleVerifyPdf = async (e) => {
    e.preventDefault();
    setVerificationResult("");

    // Validate inputs
    if (
      !verificationInputs.verifyPdf ||
      !verificationInputs.verifyId ||
      !verificationInputs.verifyKey
    ) {
      setVerificationResult("Error: Please upload PDF and enter ID + Key!");
      return;
    }

    try {
      // Read verification PDF (browser-compatible)
      const arrayBuffer = await verificationInputs.verifyPdf.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      // ✅ Extract hashed ID from STANDARD Subject metadata (as per your reference)
      const extractedHashedId = pdfDoc.getSubject();

      // Debug: Log all standard metadata (as per your reference code)
      console.log("=== PDF Metadata (Verification) ===");
      console.log("Author: ", pdfDoc.getAuthor());
      console.log("Title: ", pdfDoc.getTitle());
      console.log("Subject (Hashed ID): ", extractedHashedId);
      console.log("Creation Date: ", pdfDoc.getCreationDate());
      console.log("Page Count: ", pdfDoc.getPageCount());

      // Check if hashed ID exists
      if (!extractedHashedId) {
        setVerificationResult("❌ No Encrypted ID found in PDF metadata!");
        return;
      }

      // Re-generate hash with provided ID + Key
      const reGeneratedHash = generateHash(
        verificationInputs.verifyId,
        verificationInputs.verifyKey
      );

      // Compare hashes
      if (extractedHashedId === reGeneratedHash) {
        setVerificationResult("✅ Success: PDF is ORIGINAL (hash match)!");
      } else {
        setVerificationResult("❌ Failure: PDF is TAMPERED (hash mismatch)!");
      }
    } catch (err) {
      setVerificationResult(`Verification Error: ${err.message}`);
      console.error("Verification Error:", err);
    }
  };

  // Form submission handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate all required fields
    if (!formData.key) {
      setError("Error: Encryption key is required!");
      return;
    }
    if (!formData.pdfFile) {
      setError("Error: Please upload a valid PDF file!");
      return;
    }

    // Validate original required fields
    const requiredFields = [
      "referenceId",
      "studentName",
      "dateOfBirth",
      "course",
      "major",
      "year",
      "country",
      "institution",
      "sti",
      "qualification",
      "duration",
    ];
    const emptyFields = requiredFields.filter((field) => !formData[field]);
    if (emptyFields.length > 0) {
      setError(
        `Error: Please fill all required fields (${emptyFields.join(", ")})!`
      );
      return;
    }

    try {
      // 1. Generate unique ID (UUID)
      const uniqueId = uuidv4();
      // 2. Generate SHA-256 hash (key + id)
      const hashedId = generateHash(uniqueId, formData.key);
      // 3. Process PDF (add metadata + download)
      const pdfProcessed = await processPdf(formData.pdfFile, hashedId);

      if (pdfProcessed) {
        // 4. Create submission data object (exclude key for security)
        const submissionData = {
          id: uniqueId,
          hashedId: hashedId,
          "reference id": formData.referenceId,
          studentName: formData.studentName,
          dateOfBirth: formData.dateOfBirth,
          course: formData.course,
          major: formData.major,
          year: formData.year,
          country: formData.country,
          institution: formData.institution,
          sti: formData.sti,
          qualification: formData.qualification,
          duration: formData.duration,
          time: new Date()
            .toLocaleString("it-IT", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
            .replace(",", ""),
          pdfFileName: formData.pdfFile.name,
          pdfSize: formData.pdfFile.size,
        };

        // 5. Add submission data to certificates array
        certificates.push(submissionData);

        // 6. Log data to console (for reference)
        console.log("=== Submission Data ===", submissionData);

        // 7. Reset form (optional)
        setFormData({
          referenceId: "",
          studentName: "",
          dateOfBirth: "",
          course: "",
          major: "",
          year: "",
          country: "",
          institution: "",
          sti: "",
          qualification: "",
          duration: "",
          key: "",
          pdfFile: null,
        });

        alert(
          "✅ Form submitted successfully! Modified PDF downloaded. Check console for data."
        );
      }
    } catch (err) {
      setError(`Submission Error: ${err.message}`);
      console.error("Submission Error:", err);
    }
  };

  // UI Render
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Submission Form Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Student Information Form
          </h2>

          {/* Error Message */}
          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Original Form Fields (2-column grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reference ID
                </label>
                <input
                  type="text"
                  name="referenceId"
                  value={formData.referenceId}
                  onChange={handleChange}
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Student Name
                </label>
                <input
                  type="text"
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleChange}
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth (DD/MM/YYYY)
                </label>
                <input
                  type="text"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  placeholder="15/05/2000"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course
                </label>
                <input
                  type="text"
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  placeholder="Bachelor of Business Administration"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Major
                </label>
                <input
                  type="text"
                  name="major"
                  value={formData.major}
                  onChange={handleChange}
                  placeholder="Management Information System"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
                </label>
                <input
                  type="text"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  placeholder="2023"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  placeholder="Bangladesh"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Institution
                </label>
                <input
                  type="text"
                  name="institution"
                  value={formData.institution}
                  onChange={handleChange}
                  placeholder="American International University - Bangladesh"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  STI
                </label>
                <input
                  type="text"
                  name="sti"
                  value={formData.sti}
                  onChange={handleChange}
                  placeholder="Riconosciuta"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Qualification
                </label>
                <input
                  type="text"
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  placeholder="Titolo professionalizzante"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration
                </label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="4 anni"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            {/* New Fields: Encryption Key + PDF Upload */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Encryption Key (for Hashing)
                </label>
                <input
                  type="text"
                  name="key"
                  value={formData.key}
                  onChange={handleChange}
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Upload PDF (max 5MB)
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handlePdfUpload}
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Submit & Download Modified PDF
            </button>
          </form>
        </div>

        {/* PDF Verification Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Verify PDF Authenticity
          </h2>

          {/* Verification Result */}
          {verificationResult && (
            <div
              className={`p-3 rounded-md mb-4 ${
                verificationResult.includes("✅")
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {verificationResult}
            </div>
          )}

          <form onSubmit={handleVerifyPdf} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Original ID (from Console)
                </label>
                <input
                  type="text"
                  name="verifyId"
                  value={verificationInputs.verifyId}
                  onChange={handleVerificationChange}
                  placeholder="e.g., ad5db03b-127e-4e87-b85a-e79fa0aaab0e"
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Encryption Key (from Submission)
                </label>
                <input
                  type="text"
                  name="verifyKey"
                  value={verificationInputs.verifyKey}
                  onChange={handleVerificationChange}
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Upload PDF to Verify
              </label>
              <input
                type="file"
                accept=".pdf"
                onChange={handleVerifyPdfUpload}
                className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
            >
              Verify PDF
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Homepage;
