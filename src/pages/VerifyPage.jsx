import React from "react";
import { useParams } from "react-router-dom";
import CimeaBadge from "../components/CimeaBadge.jsx";
import verification from "../assets/verification.png";
import certificates from "../data/certificates.json";
import Logo from "../assets/Logo.svg";
import InfoIcon from "../assets/info.svg";

const VerifyPage = () => {
  // Extract unique ID from URL (e.g., ad5db03b-127e-4e87-b85a-e79fa0aaab0e)
  const { uniqueId } = useParams();

  // Find matching certificate in JSON (by unique ID)
  const certificate = certificates.find((cert) => cert.id === uniqueId);

  // Show error if no certificate found
  if (!certificate) {
    return (
      <div className="mx-12 flex items-center justify-center min-h-screen">
        <div className="bg-white rounded-xl border border-black p-8 max-w-lg text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Invalid Certificate ID
          </h2>
          <p className="text-black mb-6">
            No certificate found with the ID: {uniqueId}
          </p>
          <p className="text-[13px] text-gray-600">
            Please check the verification link and try again.
          </p>
        </div>
      </div>
    );
  }

  // Render your custom page with dynamic data
  return (
    <div className="mx-12">
      <div className="bg-white rounded-xl border border-solid border-black w-full max-w-7xl overflow-hidden">
        <div className="flex flex-col md:flex-row items-start justify-center p-6 gap-8">
          <div className="flex-1 items-start justify-center m-0 p-0">
            <h6 className="text-[26px] font-bold text-black mb-2">
              CIMEA Fast Verification
            </h6>
            <p className="text-[13px] tracking-normal leading-[1.2] font-normal text-black">
              In this tool you can check if your certificate is true and
              compliant with the data that CIMEA has saved in his security
              systems. You will have three levels of verification: the first one
              is a manual check between the certificate data and the
              informations in this page, the second is an automatic check of the
              PDF file and the third one is the transaction hash created in our
              blockchain.
            </p>
          </div>
          <div className="h-30">
            <div>
              <img src={verification} alt="Verification icon" />
            </div>
          </div>
        </div>
      </div>
      <div>
        {/* Main Flex Container */}
        <div className="flex flex-col lg:flex-row gap-6 pt-12 w-full">
          {/* Left Column: Section 1 (Dynamic Data) */}
          <div className="flex-1 w-full">
            <Section1 certificate={certificate} />
          </div>

          {/* Right Column: Sections 2 + 3 */}
          <div className="flex-1 w-full flex flex-col gap-6">
            <Section2 />
            <Section3 certificate={certificate} />
          </div>
        </div>
      </div>
    </div>
  );
};

// Section 1: Dynamic Student Data (matches your JSON fields)
function Section1({ certificate }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black">
      <div className="relative pt-4 bottom-4 right-[30px]">
        <CimeaBadge text="Attestato di Verifica" number={1} />
      </div>

      {/* Info Text */}
      <div className="flex min-h-8 flex-row items-center justify-center bg-gray-100 p-2 rounded-md mb-5 text-[13px] text-black">
        <img src={InfoIcon} alt="Info Icon" className="h-6 w-6 mr-2" />

        <p className="text-[13px] leading-[1.2] font-normal  ">
          In this section it is possible to check that the metadata displayed in
          the Statement are the same that CIMEA has saved in its Fast
          Verification system.
        </p>
      </div>

      {/* Dynamic Metadata Grid (pulled from JSON) */}
      <div className="space-y-4 text-black text-[13px] ">
        {/* Reference ID (handles space in JSON key: "reference id") */}
        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Reference ID
          </p>
          <p className="font-bold text-[13px]">{certificate["reference id"]}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-black uppercase text-[13px] font-normal">
              Name of the Holder
            </p>
            <p className="font-bold text-[13px]">{certificate.studentName}</p>
          </div>
          <div>
            <p className="text-black uppercase text-[13px] font-normal">
              Date of Birth
            </p>
            <p className="font-bold text-[13px]">{certificate.dateOfBirth}</p>
          </div>
        </div>

        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Name of the Qualification
          </p>
          <p className="font-bold text-[13px]">{certificate.course}</p>
        </div>

        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Major / Specialization
          </p>
          <p className="font-bold text-[13px]">{certificate.major}</p>
        </div>

        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Awarding Year
          </p>
          <p className="font-bold text-[13px]">{certificate.year}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-black uppercase text-[13px] font-normal">
              Country of the Education System
            </p>
            <p className="font-bold text-[13px]">{certificate.country}</p>
          </div>
          <div>
            <p className="text-black uppercase text-[13px] font-normal">
              Awarding Institution
            </p>
            <p className="font-bold text-[13px]">{certificate.institution}</p>
          </div>
        </div>

        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Status of the Institution
          </p>
          <p className="font-bold text-[13px]">{certificate.sti}</p>
        </div>

        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Type of Qualification
          </p>
          <p className="font-bold text-[13px]">{certificate.qualification}</p>
        </div>

        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Duration
          </p>
          <p className="font-bold text-[13px]">{certificate.duration}</p>
        </div>
      </div>
    </div>
  );
}

// Section 2: PDF Upload (unchanged from your original)
// Section 2: PDF Upload with metadata extraction
function Section2() {
  const [selectedFile, setSelectedFile] = React.useState(null);
  const [error, setError] = React.useState("");
  const [isExtracting, setIsExtracting] = React.useState(false);
  const fileInputRef = React.useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Reset error
      setError("");

      // Validate file type
      if (file.type !== "application/pdf") {
        setError("Please upload only PDF files.");
        setSelectedFile(null);
        return;
      }

      // Validate file size (5MB limit)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setError("File size must be less than 5MB.");
        setSelectedFile(null);
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Handle cancel button click
  const handleCancelClick = (e) => {
    e.stopPropagation(); // Prevent triggering the parent div's onClick
    setSelectedFile(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Clear the input
    }
  };

  // Extract PDF metadata
  const extractPDFMetadata = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const arrayBuffer = e.target.result;
          const uint8Array = new Uint8Array(arrayBuffer);
          const text = new TextDecoder("utf-8").decode(uint8Array);

          // Extract metadata from PDF (basic extraction)
          const metadata = {
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            lastModified: new Date(file.lastModified).toISOString(),
            // Extract PDF info if available
            title: extractPDFField(text, "/Title"),
            author: extractPDFField(text, "/Author"),
            subject: extractPDFField(text, "/Subject"),
            keywords: extractPDFField(text, "/Keywords"),
            creator: extractPDFField(text, "/Creator"),
            producer: extractPDFField(text, "/Producer"),
            creationDate: extractPDFField(text, "/CreationDate"),
            modDate: extractPDFField(text, "/ModDate"),
          };

          resolve(metadata);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsArrayBuffer(file);
    });
  };

  // Helper function to extract PDF fields
  const extractPDFField = (text, field) => {
    const regex = new RegExp(`${field}\\(([^)]+)\\)`, "i");
    const match = text.match(regex);
    return match ? match[1] : null;
  };

  // Handle check button click
  const handleCheckClick = async () => {
    if (selectedFile) {
      try {
        setIsExtracting(true);
        setError("");

        const metadata = await extractPDFMetadata(selectedFile);
        console.log("PDF Metadata:", metadata);

        // You can also display the metadata or process it further
        alert(
          `✅ PDF metadata extracted successfully! Check the console for details (F12 → Console tab).`
        );

        // Optional: You could compare with certificate data here
        // console.log('Certificate data:', certificate);
      } catch (error) {
        console.error("Error extracting PDF metadata:", error);
        setError(
          "Failed to extract PDF metadata. The file might be corrupted or not a valid PDF."
        );
      } finally {
        setIsExtracting(false);
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black">
      <div className="relative pt-4 bottom-4 right-[30px]">
        <CimeaBadge text="Verify your PDF Statement" number={2} />
      </div>

      {/* Info Text */}
      <div className="bg-gray-100 p-3 rounded-md mb-5 leading-[1.2] text-[13px] text-black">
        <div className="flex items-start">
          <img
            src={InfoIcon}
            alt="Info Icon"
            className="h-6 w-6 mr-2 flex-shrink-0"
          />
          <div>
            <p>
              In this section it is possible to proceed with the manual
              verification of the PDF Statement, by inserting it in the field
              below. The Fast Verification system will check that the metadata
              are correct and identical to the Statement issued by CIMEA in the
              first place.
            </p>
            <p className="mt-2">
              Please note that here it is possible to insert only the original
              Statement issued by CIMEA through Diplome.
            </p>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div className="space-y-4">
        <div>
          <label className="block text-[13px] font-black text-black mb-1">
            Certification PDF file <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="relative flex-1">
              <div
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-black text-[13px] font-normal cursor-pointer hover:border-black pr-10 truncate"
                onClick={handleUploadClick}
              >
                {selectedFile ? selectedFile.name : "⠀"}
              </div>
              {selectedFile && (
                <button
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 text-lg font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100"
                  onClick={handleCancelClick}
                  title="Remove file"
                  type="button"
                >
                  ×
                </button>
              )}
            </div>
            <button
              className="bg-black text-white px-4 py-2 rounded-md text-[13px] font-bold hover:bg-gray-800 cursor-pointer whitespace-nowrap"
              onClick={handleUploadClick}
              type="button"
            >
              Browse
            </button>
          </div>
          <p className="text-[11px] pl-4 font-normal text-black mt-1">
            Accepted file formats: .pdf
          </p>
          {error && (
            <p className="text-[11px] pl-4 font-normal text-red-500 mt-1">
              {error}
            </p>
          )}
        </div>

        <button
          className={`px-6 py-2 rounded-md text-[13px] font-bold mx-auto block min-w-[120px] ${
            selectedFile && !isExtracting
              ? "bg-[#d8f492] text-black hover:bg-[#c0e07a] cursor-pointer"
              : "bg-[#d8f492] text-black opacity-50 cursor-not-allowed"
          }`}
          disabled={!selectedFile || isExtracting}
          onClick={handleCheckClick}
          type="button"
        >
          {isExtracting ? "Extracting..." : "Check"}
        </button>
      </div>
    </div>
  );
}

// Section 3: Blockchain Info (unchanged from your original)
function Section3({ certificate }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black">
      <div className="relative pt-4 bottom-4 right-[30px]">
        <CimeaBadge text="ACIMEA Diplome Chain" number={3} />
      </div>

      {/* Info Text */}
      <div className="bg-gray-100 p-3 rounded-md mb-5 leading-[1.2] text-[13px] text-black">
        <div className="flex items-start">
          <img
            src={InfoIcon}
            alt="Info Icon"
            className="h-6 w-6 mr-2 flex-shrink-0"
          />
          <div>
            <p>
              This section provides access to the Certification Authority that
              issued the Statement and indicates the date on which the original
              Statement was published on the blockchain.
            </p>
            <p className="mt-2">
              Furthermore, by using the button below, it is possible to view the
              transaction hash within the CIMEA Diplome Chain, serving as proof
              of the uniqueness of the Statement.
            </p>
          </div>
        </div>
      </div>
      {/* Metadata Grid */}
      <div className="grid grid-cols-2 gap-4 mb-5 text-[13px]">
        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Certificate Authority
          </p>
          <p className="font-bold text-black">CIMEA</p>
        </div>
        <div>
          <p className="text-black uppercase text-[13px] font-normal">
            Certificate Published At
          </p>
          <p className="font-bold text-black">
            Certificate published at {certificate.time}
          </p>
        </div>
      </div>
      {/* Action Button */}
      <button
        onClick={() => {
          const url =
            "https://cimea-diplome-chain.it/tx/0xdfdf5df35b8c136116f2bd40f72bb00e788f7893b31f60ffe5111689529c3fd2";
          window.open(url, "_blank", "noopener,noreferrer");
        }}
        className="bg-[#D0EF82] text-black text-[13px] font-bold px-6 py-2 rounded-md mx-auto flex items-center justify-center gap-2"
      >
        Transaction hash <img className="h-4" src={Logo} alt="" />
      </button>
    </div>
  );
}

export default VerifyPage;
