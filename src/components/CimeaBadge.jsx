import React from "react";

export default function CimeaBadge({ text, number }) {
  return (
    <div className="relative inline-flex h-8 items-center bg-lime-300 text-black text-xl font-bold px-2 py-2 rounded-full rounded-bl-none">
      <div
        className="absolute bottom-0 left-0 w-0 h-0
                 border-t-12 border-l-16
             border-t-black border-l-transparent
                   translate-y-full"
      ></div>

      <div className="flex items-center text-sm justify-center w-5 h-5 bg-black text-white rounded-full mr-4">
        {number}
      </div>
      <span className="text-[13px] font-bold">{text}</span>
    </div>
  );
}
