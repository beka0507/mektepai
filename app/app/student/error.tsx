"use client";

export default function StudentAreaError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="demo-panel demo-note">
      <p>Ақпаратты жүктеу кезінде қате болды.</p>
      <button className="button button-blue" type="button" onClick={() => reset()}>Қайталап көру</button>
    </div>
  );
}
