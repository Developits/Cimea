import { Route, Routes } from "react-router-dom";
import "./App.css";
import VerifyPage from "./pages/VerifyPage";
import HomePage from "./pages/Homepage";

function App() {
  return (
    <div className="mt-12  min-h-screen pb-24">
      <Routes>
        <Route path="/verify/:uniqueId" element={<VerifyPage />} />
        <Route path="/" element={<HomePage />} />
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
