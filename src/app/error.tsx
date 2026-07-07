"use client";

import { useEffect } from "react";

type ErrorProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      style={{
        margin: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        fontFamily: "sans-serif",
        background: "#f8fafc",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1>حدث خطأ غير متوقع</h1>

        <p>يرجى المحاولة مرة أخرى.</p>

        <button
          onClick={reset}
          style={{
            padding: "12px 24px",
            border: "none",
            borderRadius: "8px",
            background: "#2563eb",
            color: "#fff",
            cursor: "pointer",
            marginTop: "20px",
          }}
        >
          إعادة المحاولة
        </button>
      </div>
    </div>
  );
}
