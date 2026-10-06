export default function AppLoading() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "260px",
        padding: "32px",
        gap: "12px",
        color: "var(--muted, #667085)",
      }}
      role="status"
      aria-live="polite"
    >
      <div
        style={{
          width: "32px",
          height: "32px",
          border: "3px solid var(--line, #e4e7ec)",
          borderTopColor: "var(--blue, #246b78)",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
        }}
      />
      <span style={{ fontSize: "13px", fontWeight: 500 }}>Деректер жүктелуде...</span>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
