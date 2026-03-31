import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { PDFDocument } from "pdf-lib";
import CimeaBadge from "../components/CimeaBadge.jsx";
import verification from "../assets/verification.png";
import Logo from "../assets/Logo.svg";
import InfoIcon from "../assets/info.svg";
import CloseIcon from "../assets/cancel.png";

const VerifyPage = () => {
  const { uniqueId } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔥 REAL API FETCH (REPLACED LOCAL JSON)
  const fetchCertificateById = async (id) => {
    try {
      const res = await fetch(
        `https://mywallet.cimea-deplome.it/certificates/${id}`,
      );
      const result = await res.json();

      if (!res.ok) throw new Error(result.message || "Failed to fetch");
      return result;
    } catch (err) {
      console.error("Fetch Error:", err);
      return { success: false, message: err.message };
    }
  };

  // LOAD DATA ON PAGE LOAD
  useEffect(() => {
    const loadCert = async () => {
      setLoading(true);
      const data = await fetchCertificateById(uniqueId);
      setCertificate(data);
      setLoading(false);
    };
    loadCert();
  }, [uniqueId]);

  // LOADING STATE
  // LOADING STATE (REPLACE OLD CODE WITH THIS)
  if (loading) {
    return (
      <div className="mx-12 pt-12">
        <div className="flex flex-col lg:flex-row gap-6 pt-12 w-full">
          <div className="flex-1 w-full">
            <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black flex items-center justify-center min-h-125">
              <span className="loading loading-spinner loading-xl text-[#BBF451]"></span>
            </div>
          </div>
          <div className="flex-1 w-full flex flex-col gap-6">
            <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black flex items-center justify-center min-h-75">
              <span className="loading loading-spinner loading-xl text-[#BBF451]"></span>
            </div>
            <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black flex items-center justify-center min-h-75">
              <span className="loading loading-spinner loading-xl text-[#BBF451]"></span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ERROR / NOT FOUND
  if (!certificate || !certificate.success) {
    return (
      <div className="mx-12 flex items-center justify-center min-h-screen">
        <div className="bg-white rounded-xl border border-black p-8 max-w-lg text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Invalid Certificate ID
          </h2>
          <p className="text-black mb-6">
            No certificate found with ID: {uniqueId}
          </p>
          <p className="text-[13px] text-gray-600">
            Please check your link and try again.
          </p>
        </div>
      </div>
    );
  }

  // USE REAL API DATA
  const certData = certificate.data;

  return (
    <div className="mx-12 pt-12">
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
            <img src={verification} alt="Verification icon" />
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 pt-12 w-full">
        <div className="flex-1 w-full">
          <Section1 certificate={certData} />
        </div>
        <div className="flex-1 w-full flex flex-col gap-6">
          <Section2 certificate={certData} />
          <Section3 certificate={certData} />
        </div>
      </div>
    </div>
  );
};

// --------------------------
// ALL SECTION COMPONENTS BELOW ARE UNCHANGED
// --------------------------

function Section1({ certificate }) {
  const { certificateType, verificationType } = certificate;

  return (
    <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black">
      {!certificate && (
        <span className="loading loading-spinner loading-xl text-[#BBF451]"></span>
      )}
      <div className="relative pt-4 bottom-4 right-7.5">
        {verificationType === "Comparability" ? (
          <CimeaBadge text="Attestato di Comparabilità" number={1} />
        ) : (
          <CimeaBadge text="Attestato di Verifica" number={1} />
        )}
      </div>

      <div className="flex min-h-8 flex-row items-center justify-center bg-gray-100 p-2 rounded-md mb-5 text-[13px] text-black">
        <img src={InfoIcon} alt="Info Icon" className="h-6 w-6 mr-2" />
        <p className="text-[13px] leading-[1.2] font-normal">
          In this section it is possible to check that the metadata displayed in
          the Statement are the same that CIMEA has saved in its Fast
          Verification system.
        </p>
      </div>

      <div className="space-y-4 text-black text-[13px]">
        <div>
          <p className="uppercase text-[13px] font-normal">Reference ID</p>
          <p className="font-bold">{certificate.referenceId}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="uppercase text-[13px] font-normal">
              Name of the holder
            </p>
            <p className="font-bold">{certificate.holderName}</p>
          </div>
          <div>
            <p className="uppercase text-[13px] font-normal">Date of birth</p>
            <p className="font-bold">{certificate.dateOfBirth}</p>
          </div>
        </div>

        <div>
          <p className="uppercase text-[13px] font-normal">
            Name of the qualification
          </p>
          <p className="font-bold">{certificate.qualificationName}</p>
        </div>

        {certificateType === "Masters" && (
          <div>
            <p className="uppercase text-[13px] font-normal">
              Major / Specialization
            </p>
            <p className="font-bold">{certificate.majorSpecialization}</p>
          </div>
        )}

        <div>
          <p className="uppercase text-[13px] font-normal">Awarding year</p>
          <p className="font-bold">{certificate.awardingYear}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="uppercase text-[13px] font-normal">
              Country of the Education System
            </p>
            <p className="font-bold">{certificate.educationCountry}</p>
          </div>
          <div>
            <p className="uppercase text-[13px] font-normal">
              Awarding institution
            </p>
            <p className="font-bold">{certificate.awardingInstitution}</p>
          </div>
        </div>

        <div>
          <p className="uppercase text-[13px] font-normal">
            Status of the institution
          </p>
          <p className="font-bold">{certificate.institutionStatus}</p>
        </div>

        {certificateType === "Bachelor" && (
          <div>
            <p className="uppercase text-[13px] font-normal">
              Teaching institution
            </p>
            <p className="font-bold">{certificate.teachingInstitution}</p>
          </div>
        )}

        <div>
          <p className="uppercase text-[13px] font-normal">
            Type of qualification
          </p>
          <p className="font-bold">{certificate.qualificationType}</p>
        </div>

        {certificateType === "Masters" && (
          <div>
            <p className="uppercase text-[13px] font-normal">Duration</p>
            <p className="font-bold">{certificate.duration}</p>
          </div>
        )}

        {verificationType === "Comparability" && (
          <>
            <div>
              <p className="uppercase text-[13px] font-normal">
                Classification / Level
              </p>
              <p className="font-bold">{certificate.classificationLevel}</p>
            </div>
            <div>
              <p className="uppercase text-[13px] font-normal">
                Evaluation notes
              </p>
              <p className="font-bold">{certificate.evaluationNotes}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Section2({ certificate }) {
  const [selectedFile, setSelectedFile] = React.useState(null);
  const [verificationResult, setVerificationResult] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const fileInputRef = React.useRef(null);

  const spinnerStyle = {
    border: "3px solid #f3f3f3",
    borderTop: "3px solid #000",
    borderRadius: "50%",
    width: "16px",
    height: "16px",
    animation: "spin 1s linear infinite",
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setVerificationResult("");
      if (file.type !== "application/pdf") {
        setSelectedFile(null);
        return;
      }
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUploadClick = () => fileInputRef.current?.click();
  const handleCancelClick = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    fileInputRef.current.value = "";
  };

  const extractHashFromPDF = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    return pdfDoc.getSubject();
  };

  const handleCheckClick = async () => {
    if (!selectedFile) return;
    try {
      setIsLoading(true);
      setVerificationResult("");
      const pdfHashedId = await extractHashFromPDF(selectedFile);
      const storedHashedId = certificate.hashedId;
      const result =
        pdfHashedId === storedHashedId
          ? {
              type: "success",
              message: "Certification PDF has been verified and it IS valid!",
            }
          : {
              type: "error",
              message:
                "Certification PDF has been verified and it is NOT valid",
            };

      setTimeout(() => {
        setVerificationResult(result);
        setIsLoading(false);
      }, 1000);
      // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setTimeout(() => {
        setVerificationResult({
          type: "error",
          message: "Certification PDF has been verified and it is NOT valid",
        });
        setIsLoading(false);
      }, 1000);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black">
      <style jsx global>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
      {!certificate && (
        <span className="loading loading-spinner loading-xl text-[#BBF451]"></span>
      )}
      <div className="relative pt-4 bottom-4 right-7.5">
        <CimeaBadge text="Verify your PDF Statement" number={2} />
      </div>

      <div className="bg-gray-100 p-3 rounded-md mb-5 leading-[1.2] text-[13px] text-black">
        <div className="flex items-start">
          <img
            src={InfoIcon}
            alt="Info Icon"
            className="h-6 w-6 mr-2 shrink-0"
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

      <div className="space-y-4">
        <div>
          <label className="block text-[13px] font-black text-black mb-1">
            Certification PDF file <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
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
                  className="absolute right-2 top-1/2 transform -translate-y-1/2"
                  onClick={handleCancelClick}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div
                      style={{ ...spinnerStyle, width: "12px", height: "12px" }}
                    ></div>
                  ) : (
                    <img src={CloseIcon} alt="Close Icon" className="h-6 w-6" />
                  )}
                </button>
              )}
            </div>
            <button
              className="bg-black text-white px-4 rounded-md text-[13px] font-bold"
              onClick={handleUploadClick}
              disabled={isLoading}
            >
              Upload
            </button>
          </div>
        </div>

        <button
          className={`px-6 py-2 rounded-md text-black text-[13px] font-bold mx-auto block ${selectedFile && !isLoading ? "bg-[#c8f064] cursor-pointer" : "bg-[#d8f492] opacity-70"}`}
          disabled={!selectedFile || isLoading}
          onClick={handleCheckClick}
        >
          {isLoading ? <div style={spinnerStyle}></div> : "Check"}
        </button>

        {(isLoading || verificationResult) && (
          <div className="px-4 pb-2 rounded-md min-h-15 flex items-center justify-center">
            {isLoading ? (
              <div
                style={{ ...spinnerStyle, width: "30px", height: "30px" }}
              ></div>
            ) : (
              <div
                className={`font-bold text-[18px] ${verificationResult.type === "success" ? "bg-green-500 text-white p-2 rounded-md" : "bg-[#c0272d] text-white p-2 rounded-md"}`}
              >
                {verificationResult.message}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Section3({ certificate }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black">
      {!certificate && (
        <span className="loading loading-spinner loading-xl text-[#BBF451]"></span>
      )}
      <div className="relative pt-4 bottom-4 right-7.5">
        <CimeaBadge text="CIMEA Diplome Chain" number={3} />
      </div>

      <div className="bg-gray-100 p-3 rounded-md mb-5 leading-[1.2] text-[13px] text-black">
        <div className="flex items-start">
          <img
            src={InfoIcon}
            alt="Info Icon"
            className="h-6 w-6 mr-2 shrink-0"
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

      <div className="grid grid-cols-2 gap-4 mb-5 text-[13px]">
        <div>
          <p className="uppercase text-black text-[13px] font-normal">
            Certificate Authority
          </p>
          <p className="font-bold text-black">CIMEA</p>
        </div>
        <div>
          <p className="uppercase text-black text-[13px] font-normal">
            Certificate Published At
          </p>
          <p className="font-bold text-black">
            Certificate published at {certificate.submittedAt}
          </p>
        </div>
      </div>

      <button
        onClick={() =>
          window.open(
            "https://cimea-diplome-chain.it/tx/0xdfdf5df35b8c136116f2bd40f72bb00e788f7893b31f60ffe5111689529c3fd2",
            "_blank",
          )
        }
        className="bg-[#D0EF82] text-black text-[13px] font-bold px-6 py-2 rounded-md mx-auto flex items-center justify-center gap-2"
      >
        Transaction hash <img className="h-4" src={Logo} alt="" />
      </button>
    </div>
  );
}

export default VerifyPage;
