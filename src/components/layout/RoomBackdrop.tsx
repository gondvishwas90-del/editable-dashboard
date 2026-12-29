import React from "react";

export function RoomBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/room-backdrop.jpg"
        alt=""
        className="h-full w-full scale-x-[-1] object-cover object-center"
        style={{
          filter: "sepia(0.32) saturate(1.24) brightness(0.91) contrast(1.05)",
        }}
      />
      {/* Warm architectural sunlight & shadow balance matching v63 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(960px 620px at 84% 20%, rgba(255, 240, 222, 0.3), transparent 68%), linear-gradient(95deg, rgba(64, 34, 22, 0.38) 0%, rgba(118, 76, 56, 0.14) 38%, transparent 72%)",
        }}
      />
    </div>
  );
}
