import React from "react";

export default function CimeaBadge({ text, number }) {
  return (
    <div className="relative inline-flex w-full max-w-70 sm:w-2/3 h-8 items-center bg-lime-300 text-black font-bold px-4 sm:px-12 py-2 rounded-xl rounded-bl-none whitespace-nowrap">
      <div
        className="absolute bottom-0 left-0 w-0 h-0
                 border-t-6 border-l-10
             border-t-black border-l-transparent
                   translate-y-full"
      ></div>

      {/* Number circle (won't shrink on mobile) */}
      <div className="flex items-center text-sm justify-center w-5 h-5 bg-black text-white rounded-full mr-2 sm:mr-4 shrink-0">
        {number}
      </div>

      {/* Text: Single line on mobile (NO WRAP) */}
      <span className="text-[13px] font-bold">{text}</span>
    </div>
  );
}
