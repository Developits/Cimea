import { Route, Routes } from "react-router-dom";
import "./App.css";
import Lock from "./assets/Lock.svg";
import VerifyPage from "./pages/VerifyPage";
import HomePage from "./pages/Homepage";
import PDFAnalyzer from "./pages/PDFAnalyzer";

function App() {
  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto pb-24">
        <Routes>
          <Route path="/verify/:uniqueId" element={<VerifyPage />} />
          <Route path="/pdf" element={< PDFAnalyzer/>} />
          <Route path="/" element={<HomePage />} />
        </Routes>
      </div>
      <div className="bg-white border border-[#CDCDCD] border-opacity-80 fixed top-[70%] right-0 rounded-md rounded-br-none rounded-tr-none">
        <img src={Lock} alt="Lock icon" className="w-[38px] h-[38px]" />
      </div>

      <footer className="footer sm:footer-horizontal fixed bottom-0 bg-[#F0F0F0] text-black p-4 w-full z-10">
        <aside>
          <p>Copyright © 2024 - All rights reserved</p>
        </aside>
      </footer>
    </div>
  );
}

export default App;
