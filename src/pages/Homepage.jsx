import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";

const Homepage = () => {
  // 🔵 FORM DATA (NO id, NO hash)
  const [formData, setFormData] = useState({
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

  // 🔵 RESPONSE DATA
  const [result, setResult] = useState(null);

  // 🔵 PDF TOOL
  const [pdfFile, setPdfFile] = useState(null);
  const [hashInput, setHashInput] = useState("");

  const [error, setError] = useState("");

  // INPUT CHANGE
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 🔥 PART 1: SUBMIT TO SERVER
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/certificates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error("Submission failed");
      }

      setResult(data);
      setHashInput(data.hashedId); // auto fill for pdf tool
    } catch (err) {
      setError(err.message);
    }
  };

  // 🔥 PART 2: PDF UPLOAD
  const handlePdfUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Only PDF allowed");
      return;
    }

    setPdfFile(file);
  };

  // 🔥 ATTACH HASH TO PDF
  const attachHashToPdf = async () => {
    if (!pdfFile || !hashInput) {
      setError("Upload PDF and provide hash");
      return;
    }

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      // 🔐 Attach hash in metadata
      pdfDoc.setSubject(hashInput);

      const pdfBytes = await pdfDoc.save();

      const blob = new Blob([pdfBytes], { type: "application/pdf" });

      saveAs(blob, "verified_certificate.pdf");
      // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("PDF processing failed");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-10">
      <h1 className="text-2xl font-bold">Certificate System</h1>

      {error && <div className="text-red-500">{error}</div>}

      {/* 🔵 PART 1: FORM */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="referenceId"
          placeholder="Reference ID"
          onChange={handleChange}
          required
        />
        <input
          name="holderName"
          placeholder="Holder Name"
          onChange={handleChange}
          required
        />
        <input
          name="dateOfBirth"
          placeholder="DOB"
          onChange={handleChange}
          required
        />
        <input
          name="qualificationName"
          placeholder="Qualification"
          onChange={handleChange}
          required
        />
        <input
          name="awardingYear"
          placeholder="Year"
          onChange={handleChange}
          required
        />

        <button className="btn btn-primary">Submit</button>
      </form>

      {/* 🔵 RESULT */}
      {result && (
        <div className="bg-green-100 p-4 rounded">
          <p>
            <b>ID:</b> {result.id}
          </p>
          <p>
            <b>Hash:</b> {result.hashedId}
          </p>
          <p>
            <b>Verify:</b> {result.verifyUrl}
          </p>
        </div>
      )}

      {/* 🟡 PART 2: PDF TOOL */}
      <div className="border p-4 rounded space-y-3">
        <h2 className="font-semibold">Attach Hash to PDF</h2>

        <input
          type="text"
          placeholder="Paste Hash"
          value={hashInput}
          onChange={(e) => setHashInput(e.target.value)}
          className="w-full border p-2"
        />

        <input
          type="file"
          accept="application/pdf"
          onChange={handlePdfUpload}
        />

        <button onClick={attachHashToPdf} className="btn btn-secondary">
          Attach & Download PDF
        </button>
      </div>
    </div>
  );
};

export default Homepage;
