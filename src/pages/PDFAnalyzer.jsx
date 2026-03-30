import { useState } from "react";
import { PDFDocument } from "pdf-lib";

const PDFAnalyzer = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Analyze PDF function
  const analyzePDF = async () => {
    if (!pdfFile) {
      setError("Please upload a PDF file first");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      // Read the PDF file
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      // Basic PDF Info
      const pageCount = pdfDoc.getPageCount();
      const pages = pdfDoc.getPages();

      console.log(pages);
      // Check for form fields (AcroForm)
      let formFields = [];
      let hasForm = false;
      let formType = null;

      try {
        const form = pdfDoc.getForm();
        const fields = form.getFields();

        if (fields.length > 0) {
          hasForm = true;
          formType = "AcroForm";

          // Analyze each field
          formFields = fields.map((field) => {
            const fieldType = field.constructor.name;
            const fieldName = field.getName();
            const isReadOnly = field.isReadOnly ? field.isReadOnly() : false;

            // Check if field is fillable
            let isEditable = true;
            if (isReadOnly) isEditable = false;

            return {
              name: fieldName,
              type: fieldType,
              isReadOnly,
              isEditable,
              canEdit: !isReadOnly, // You can edit if not read-only
            };
          });
        }
      } catch (formError) {
        console.log("No AcroForm found or error accessing form:", formError);
      }

      // Check for XFA forms (older PDF forms)
      const hasXFA =
        pdfDoc.catalog.has("AcroForm") &&
        pdfDoc.catalog.lookup("AcroForm")?.has("XFA");

      if (hasXFA) {
        formType = "XFA Form (Legacy)";
        hasForm = true;
      }

      // Removed unused hasText variable

      // Determine overall editability
      let canEdit = false;
      let editMethods = [];

      if (hasForm && formFields.length > 0) {
        const editableFields = formFields.filter((f) => f.isEditable);
        if (editableFields.length > 0) {
          canEdit = true;
          editMethods.push("Fill Form Fields");
        }
      }

      // Even without forms, you can add text
      canEdit = true; // You can always add text to PDFs
      editMethods.push("Add Text Annotations");

      // Store analysis results
      setAnalysis({
        fileName: pdfFile.name,
        fileSize: (pdfFile.size / 1024).toFixed(2) + " KB",
        pageCount,
        hasForm,
        formType,
        formFields,
        fieldCount: formFields.length,
        editableFieldCount: formFields.filter((f) => f.isEditable).length,
        readOnlyFieldCount: formFields.filter((f) => f.isReadOnly).length,
        canEdit,
        editMethods,
        recommendations: getRecommendations(hasForm, formFields, hasXFA),
      });
    } catch (err) {
      setError("Failed to analyze PDF: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Get recommendations based on analysis
  const getRecommendations = (hasForm, formFields, hasXFA) => {
    const recs = [];

    if (hasXFA) {
      recs.push(
        "⚠️ This PDF uses older XFA forms. Consider using a modern PDF with AcroForms.",
      );
    }

    if (!hasForm) {
      recs.push(
        "📄 This PDF has no form fields. You can still add text to specific positions.",
      );
      recs.push(
        "📍 You'll need to specify X,Y coordinates for text placement.",
      );
    } else if (formFields.length === 0) {
      recs.push("📋 Form structure detected but no fillable fields found.");
    } else {
      const editableCount = formFields.filter((f) => f.isEditable).length;
      if (editableCount === 0) {
        recs.push("🔒 All fields are read-only. Cannot edit form fields.");
      } else {
        recs.push(`✅ Found ${editableCount} editable field(s) you can fill.`);
        recs.push(
          "📝 Field names: " + formFields.map((f) => f.name).join(", "),
        );
      }
    }

    return recs;
  };

  // Handle file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check if it's PDF
    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed!");
      setPdfFile(null);
      return;
    }

    // Check size (10MB max for analysis)
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB!");
      setPdfFile(null);
      return;
    }

    setPdfFile(file);
    setError("");
    setAnalysis(null); // Clear previous analysis
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            📄 PDF Field Analyzer
          </h1>
          <p className="text-gray-600">
            Upload a PDF to check if it has editable fields
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
              id="pdf-upload"
            />
            <label
              htmlFor="pdf-upload"
              className="cursor-pointer inline-flex flex-col items-center"
            >
              <svg
                className="w-12 h-12 text-gray-400 mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <span className="text-gray-600 mb-1">
                {pdfFile ? pdfFile.name : "Click to upload PDF"}
              </span>
              <span className="text-sm text-gray-400">Max file size: 10MB</span>
            </label>
          </div>

          {pdfFile && (
            <div className="mt-4 flex items-center justify-between bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-blue-500 mr-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path
                    fillRule="evenodd"
                    d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm text-blue-700">
                  Ready to analyze: {pdfFile.name} (
                  {(pdfFile.size / 1024).toFixed(2)} KB)
                </span>
              </div>
              <button
                onClick={() => {
                  setPdfFile(null);
                  setAnalysis(null);
                  setError("");
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
          )}

          {error && (
            <div className="mt-4 bg-red-50 text-red-700 p-3 rounded-lg">
              ⚠️ {error}
            </div>
          )}

          {/* Analyze Button */}
          <button
            onClick={analyzePDF}
            disabled={!pdfFile || loading}
            className={`mt-4 w-full py-3 px-4 rounded-lg font-medium transition-colors ${
              !pdfFile || loading
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Analyzing PDF...
              </span>
            ) : (
              "🔍 Analyze PDF"
            )}
          </button>
        </div>

        {/* Analysis Results */}
        {analysis && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Analysis Results
            </h2>

            {/* Quick Status Card */}
            <div
              className={`p-4 rounded-lg mb-6 ${
                analysis.editableFieldCount > 0
                  ? "bg-green-50 border border-green-200"
                  : analysis.hasForm
                    ? "bg-yellow-50 border border-yellow-200"
                    : "bg-blue-50 border border-blue-200"
              }`}
            >
              <div className="flex items-center">
                <div className="shrink-0">
                  {analysis.editableFieldCount > 0 ? (
                    <span className="text-4xl">✅</span>
                  ) : analysis.hasForm ? (
                    <span className="text-4xl">⚠️</span>
                  ) : (
                    <span className="text-4xl">📄</span>
                  )}
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold">
                    {analysis.editableFieldCount > 0
                      ? "This PDF has editable fields!"
                      : analysis.hasForm
                        ? "This PDF has forms but no editable fields"
                        : "This PDF has no form fields"}
                  </h3>
                  <p className="text-sm mt-1">
                    {analysis.editableFieldCount > 0
                      ? `Found ${analysis.editableFieldCount} field(s) you can fill`
                      : analysis.hasForm
                        ? "All fields are read-only or locked"
                        : "You can still add text to specific positions"}
                  </p>
                </div>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 p-3 rounded">
                <span className="text-sm text-gray-500">File Name</span>
                <p className="font-medium truncate">{analysis.fileName}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <span className="text-sm text-gray-500">File Size</span>
                <p className="font-medium">{analysis.fileSize}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <span className="text-sm text-gray-500">Pages</span>
                <p className="font-medium">{analysis.pageCount}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <span className="text-sm text-gray-500">Form Type</span>
                <p className="font-medium">{analysis.formType || "None"}</p>
              </div>
            </div>

            {/* Form Fields List */}
            {analysis.formFields.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2">📋 Form Fields Found:</h3>
                <div className="bg-gray-50 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Field Name
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Type
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {analysis.formFields.map((field, index) => (
                        <tr key={index}>
                          <td className="px-4 py-2 text-sm font-mono">
                            {field.name}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            {field.type.replace("Field", "")}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            {field.isReadOnly ? (
                              <span className="text-red-600">🔒 Read Only</span>
                            ) : (
                              <span className="text-green-600">
                                ✅ Editable
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Recommendations */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">💡 Recommendations:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {analysis.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>

            {/* Quick Test Actions */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => alert("This would open the edit interface")}
                disabled={analysis.editableFieldCount === 0}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium ${
                  analysis.editableFieldCount > 0
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                ✏️ Edit Form Fields
              </button>
              <button
                onClick={() =>
                  alert("This would open text placement interface")
                }
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                📝 Add Text to PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFAnalyzer;
