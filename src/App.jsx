import { Route, Routes } from "react-router-dom";
import "./App.css";
import Lock from "./assets/Lock.svg";
import VerifyPage from "./pages/VerifyPage";
import HomePage from "./pages/Homepage";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import CookieConsent from "./components/CookieConsent";

function App() {
  return (
    // PARENT LAYOUT FIX: min-h-screen + flex flex-col (critical)
    <div className="flex flex-col min-h-screen">
      {/* CONTENT AREA: flex-1 + NO pb-24 + safe padding for fixed footer */}
      <div className="flex-1 overflow-y-auto pb-16">
        <Routes>
          {/* 🔓 PUBLIC */}
          <Route path="/verify/:uniqueId" element={<VerifyPage />} />
          <Route path="/login" element={<Login />} />

          {/* 🔐 PROTECTED */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>

      {/* Lock Icon */}
      <div className="bg-white border border-[#CDCDCD] border-opacity-80 fixed top-[70%] right-0 rounded-md rounded-br-none rounded-tr-none">
        <img src={Lock} alt="Lock icon" className="w-9.5 h-9.5" />
      </div>

      <CookieConsent />

      {/* Footer - keep fixed as you have it */}
      <footer className="footer sm:footer-horizontal fixed bottom-0 bg-[#F0F0F0] text-black p-4 w-full z-10">
        <aside>
          <p>Copyright © 2024 - All rights reserved</p>
        </aside>
      </footer>
    </div>
  );
}

export default App;
