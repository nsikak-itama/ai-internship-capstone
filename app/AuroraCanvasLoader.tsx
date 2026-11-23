"use client";

import dynamic from "next/dynamic";

const AuroraCanvas = dynamic(
  () => import("./AuroraCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="aurora-loading">
        Loading aurora...
      </div>
    ),
  }
);

export default function AuroraCanvasLoader() {
  return <AuroraCanvas />;
}