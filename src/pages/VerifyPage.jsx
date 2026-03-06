import React from "react";
import { useParams } from "react-router-dom";
import CimeaBadge from "../components/CimeaBadge.jsx";
import verification from "../assets/verification.png";
import certificates from "../data/certificates.json";
import Logo from "../assets/Logo.svg";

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
        <div className="flex flex-col md:flex-row items-center p-6 gap-8">
          <div className="flex-1 m-0 p-0">
            <h6 className="text-[26px] font-bold text-black mb-2">
              CIMEA Fast Verification
            </h6>
            <p className="text-[13px] tracking-normal leading-none font-normal text-black">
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
      <div className="relative pt-4 bottom-4 right-8">
        <CimeaBadge text="Attestato di Verifica" number={1} />
      </div>

      {/* Info Text */}
      <div className="flex  flex-wrap bg-gray-100 p-2 rounded-md mb-5 text-[13px] text-black">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6 ml-2"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>

        <p className="text-[13px] font-normal ">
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
function Section2() {
  return (
    <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black">
      <div className="relative pt-4 bottom-4 right-8">
        <CimeaBadge text="Verify your PDF Statement" number={2} />
      </div>

      {/* Info Text */}
      <div className="bg-gray-100 p-3 rounded-md mb-5 text-[13px] text-gray-700">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6 ml-2"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p>
          In this section it is possible to proceed with the manual verification
          of the PDF Statement, by inserting it in the field below. The Fast
          Verification system will check that the metadata are correct and
          identical to the Statement issued by CIMEA in the first place.
        </p>
        <p className="mt-2">
          Please note that here it is possible to insert only the original
          Statement issued by CIMEA through Diplome.
        </p>
      </div>

      {/* Upload Area */}
      <div className="space-y-4">
        <div>
          <label className="block text-[13px] font-black text-black mb-1">
            Certification PDF file <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <input
              type="file"
              className="flex-1  border border-gray-300 rounded-md px-3 py-2 text-black text-[13px] font-normal"
              readOnly
            />
            <button className="bg-black text-white px-4 py-2 rounded-md text-[13px] font-bold hover:bg-gray-800">
              Upload
            </button>
          </div>
          <p className="text-[13px] text-black mt-1">
            Accepted file formats: .pdf.
          </p>
        </div>

        <button className="bg-lime-300 disabled: text-black text-[13px] font-bold px-6 py-2 rounded-md hover:bg-lime-400 mx-auto block">
          Check
        </button>
      </div>
    </div>
  );
}

// Section 3: Blockchain Info (unchanged from your original)
function Section3({ certificate }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-5 border border-solid border-black">
      <div className="relative pt-4 bottom-4 right-8">
        <CimeaBadge text="ACIMEA Diplome Chain" number={3} />
      </div>

      {/* Info Text */}
      <div className="bg-gray-100 p-3 rounded-md mb-5 text-[13px] text-gray-700">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6 ml-2"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p>
          This section provides access to the Certification Authority that
          issued the Statement and indicates the date on which the original
          Statement was published on the blockchain.
        </p>
        <p className="mt-2">
          Furthermore, by using the button below, it is possible to view the
          transaction hash within the CIMEA Diplome Chain, serving as proof of
          the uniqueness of the Statement.
        </p>
      </div>
      {/* Metadata Grid */}
      <div className="grid grid-cols-2 gap-4 mb-5 text-[13px]">
        <div>
          <p className="text-black uppercase ttext-[13px] font-normal">
            Certificate Authority
          </p>
          <p className="font-bold text-black">CIMEA</p>
        </div>
        <div>
          <p className="text-black uppercase ttext-[13px] font-normal">
            Certificate Published At
          </p>
          <p className="font-bold text-black">
            Certificate published at {certificate.time}
          </p>
        </div>
      </div>
      {/* Action Button */}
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
