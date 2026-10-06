"use client";

import { useState } from "react";
import { DoorClosed, Plus, Users } from "lucide-react";
import type { RoomItem } from "@/types/operations";

export function AdminRoomsManager({ initialRooms }: { initialRooms: RoomItem[] }) {
  const [rooms, setRooms] = useState<RoomItem[]>(initialRooms);
  const [roomNumber, setRoomNumber] = useState("");
  const [floor, setFloor] = useState(2);
  const [roomType, setRoomType] = useState<RoomItem["roomType"]>("CLASSROOM");
  const [capacity, setCapacity] = useState(30);
  const [adding, setAdding] = useState(false);

  async function handleAddRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!roomNumber.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/admin/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_room",
          roomNumber: roomNumber.trim(),
          floor: Number(floor),
          roomType,
          capacity: Number(capacity),
        }),
      });
      const data = await res.json();
      if (res.ok && data.room) {
        setRooms([data.room, ...rooms]);
        setRoomNumber("");
      }
    } finally {
      setAdding(false);
    }
  }

  const typeLabel: Record<RoomItem["roomType"], string> = {
    CLASSROOM: "Оқу кабинеті",
    LAB: "Зертхана / IT",
    SPORTS: "Спортзал",
    HALL: "Акт залы",
    LIBRARY: "Кітапхана",
  };

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="demo-panel">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "17px" }}>Мектеп кабинеттері мен бөлмелері ({rooms.length})</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--muted, #687a7d)" }}>
              Оқу аудиториялары, зертханалар, сыйымдылығы және қабаттары.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddRoom} style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Кабинет № (мыс: 402)"
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            className="chat-input"
            style={{ width: "160px" }}
            required
          />
          <select
            value={floor}
            onChange={(e) => setFloor(Number(e.target.value))}
            className="chat-input"
            style={{ padding: "6px 10px" }}
          >
            {[1, 2, 3, 4, 5].map((fl) => (
              <option key={fl} value={fl}>
                {fl}-қабат
              </option>
            ))}
          </select>
          <select
            value={roomType}
            onChange={(e) => setRoomType(e.target.value as RoomItem["roomType"])}
            className="chat-input"
            style={{ padding: "6px 10px" }}
          >
            <option value="CLASSROOM">Оқу кабинеті</option>
            <option value="LAB">Зертхана / IT</option>
            <option value="SPORTS">Спорт зал</option>
            <option value="HALL">Акт залы</option>
            <option value="LIBRARY">Кітапхана</option>
          </select>
          <input
            type="number"
            placeholder="Сыйымдылығы"
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            className="chat-input"
            style={{ width: "120px" }}
            min={1}
            max={500}
          />
          <button
            type="submit"
            disabled={adding}
            className="button button-blue button-small"
            style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
          >
            <Plus size={13} /> {adding ? "Қосылуда..." : "Кабинет қосу"}
          </button>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "10px" }}>
          {rooms.map((room) => (
            <div
              key={room.id}
              style={{
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid var(--line, #dce4e1)",
                background: "var(--paper, #fff)",
                display: "grid",
                gap: "6px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <b style={{ fontSize: "15px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <DoorClosed size={16} color="var(--blue, #246b78)" /> №{room.roomNumber}
                </b>
                <span className="pill" style={{ fontSize: "10px" }}>
                  {room.floor}-қабат
                </span>
              </div>
              <div style={{ fontSize: "12px", color: "var(--muted, #687a7d)" }}>
                {typeLabel[room.roomType]}
              </div>
              <div style={{ fontSize: "11px", color: "var(--ink, #162c37)", display: "flex", alignItems: "center", gap: "4px" }}>
                <Users size={12} /> Сыйымдылығы: {room.capacity} орын
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
