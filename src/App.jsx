import { Route, Routes } from "react-router-dom";
import "./App.css";
import VerifyPage from "./pages/VerifyPage";

function App() {
  return (
    <div className="mt-12  min-h-screen pb-24">
      <Routes>
        <Route path="/verify/:uniqueId" element={<VerifyPage />} />
        <Route
          path="/"
          element={
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-800">
                CIMEA Diploma Verification
              </h1>
              <p className="mt-2 text-gray-600">
                Use a verification link to check a certificate
              </p>
            </div>
          }
        />
      </Routes>
      <footer className="footer sm:footer-horizontal fixed bottom-0 bg-[#F0F0F0] text-black p-4 w-full z-10">
        <aside>
          <p>Copyright © 2024 - All rights reserved</p>
        </aside>
      </footer>
    </div>
  );
}

export default App;
