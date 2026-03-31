import { useState } from "react";

export default function CookieConsent() {
  const [show, setShow] = useState(() => {
    if (typeof window === "undefined") return false;
    return !localStorage.getItem("cookie-consent");
  });

  const [consent, setConsent] = useState({
    necessary: true,
    functionality: false,
    experience: false,
    measurement: false,
    marketing: false,
  });

  const closeWithAnimation = () => {
    setShow(false);
  };

  const rejectAll = () => {
    const onlyNecessary = {
      necessary: true,
      functionality: false,
      experience: false,
      measurement: false,
      marketing: false,
    };
    setConsent(onlyNecessary);
    localStorage.setItem("cookie-consent", JSON.stringify(onlyNecessary));
    closeWithAnimation();
  };

  const save = () => {
    localStorage.setItem("cookie-consent", JSON.stringify(consent));
    closeWithAnimation();
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white text-black text-sm z-50 border-t border-gray-200 shadow-lg animate-slideUp">
      <div className="p-6 max-w-6xl mx-auto">
        {/* CONTENT EXACTLY LIKE YOUR SOURCE */}
        <div className="mb-5 leading-relaxed">
          <p className="mb-2">
            We and selected third parties use cookies or similar technologies
            for technical purposes and, with your consent, for
            <strong>
              {" "}
              functionality, experience, measurement and “marketing
              (personalized ads)”
            </strong>{" "}
            as specified in the
            <a
              href="https://www.iubenda.com/privacy-policy/59902369/cookie-policy"
              target="_blank"
              rel="noopener"
              className="text-blue-600 underline ml-1"
            >
              cookie policy
            </a>
            .
          </p>
          <p className="mb-2">
            You can freely give, deny, or withdraw your consent at any time by
            accessing the preferences panel. Denying consent may make related
            features unavailable.
          </p>
          <p>
            Use the “Accept all” button to consent. Use the “Reject all” button
            to continue without accepting.
          </p>
        </div>

        {/* 5 TOGGLES — EXACT SAME ORDER & NAMES */}
        <div className="flex flex-wrap gap-5 mb-6">
          <label className="flex items-center gap-2 cursor-default">
            <input
              type="checkbox"
              checked
              disabled
              className="toggle border-indigo-600 bg-[#76DCBC] checked:border-orange-500 checked:bg-[#1CC691]"
            />
            <span className="text-sm font-medium">Necessary</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={consent.functionality}
              onChange={() =>
                setConsent((p) => ({ ...p, functionality: !p.functionality }))
              }
              className="toggle bg-[#CCCCCC] checked:bg-[#1CC691] focus:ring-2 focus:ring-offset-2 focus:ring-[#70b3ff]   border-[#CCCCCC] checked:border-[#1CC691]"
            />
            <span className="text-sm font-medium">Functionality</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={consent.experience}
              onChange={() =>
                setConsent((p) => ({ ...p, experience: !p.experience }))
              }
              className="toggle bg-[#CCCCCC] checked:bg-[#1CC691] focus:ring-2 focus:ring-offset-2 focus:ring-[#70b3ff]   border-[#CCCCCC] checked:border-[#1CC691]"
            />
            <span className="text-sm font-medium">Experience</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={consent.measurement}
              onChange={() =>
                setConsent((p) => ({ ...p, measurement: !p.measurement }))
              }
              className="toggle bg-[#CCCCCC] checked:bg-[#1CC691] focus:ring-2 focus:ring-offset-2 focus:ring-[#70b3ff]   border-[#CCCCCC] checked:border-[#1CC691]"
            />
            <span className="text-sm font-medium">Measurement</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={consent.marketing}
              onChange={() =>
                setConsent((p) => ({ ...p, marketing: !p.marketing }))
              }
              className="toggle bg-[#CCCCCC] checked:bg-[#1CC691] focus:ring-2 focus:ring-offset-2 focus:ring-[#70b3ff]   border-[#CCCCCC] checked:border-[#1CC691]"
            />
            <span className="text-sm font-medium">Marketing</span>
          </label>
        </div>

        {/* BUTTONS: SAME ORDER + STYLE */}
        <div className="flex justify-between items-center flex-wrap gap-3">
          <button className="btn text-[#4d4d4d] border-none rounded-full bg-[#CCCCCC] btn-md">
            Learn more
          </button>
          <div className="flex gap-2">
            <button
              onClick={rejectAll}
              className="btn btn-md border-none rounded-full bg-[#0067B9] text-white py-2 px-4 hover:bg-[#005a9e]"
            >
              Reject all
            </button>
            <button
              onClick={save}
              className="btn btn-md border-none rounded-full bg-[#0067B9] text-white py-2 px-4 hover:bg-[#005a9e]"
            >
              Save and continue
            </button>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slideUp {
          animation: slideUp 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
