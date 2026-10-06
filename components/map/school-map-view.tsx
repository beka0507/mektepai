"use client";

import { useState } from "react";
import {
  Info,
  Layers,
  MapPin,
  Search
} from "lucide-react";

export type RoomDetail = {
  id: string;
  floor: 1 | 2 | 3;
  name: string;
  subject?: string;
  teacher?: string;
  type: "classroom" | "facility" | "admin";
  equipment: string[];
  description: string;
};

const schoolRooms: RoomDetail[] = [
  // 1st Floor
  {
    id: "r101",
    floor: 1,
    name: "101-кабинет",
    subject: "Қазақ тілі мен әдебиеті",
    teacher: "А. Омарова",
    type: "classroom",
    equipment: ["Интерактивті тақта", "Кітап қоры", "24 парта"],
    description: "1-қабаттың шығыс қанатындағы қазақ тілі кабинеті.",
  },
  {
    id: "r108",
    floor: 1,
    name: "108-кабинет",
    subject: "Физика кабинеті және зертхана",
    teacher: "Б. Сейітов",
    type: "classroom",
    equipment: ["Демонстрациялық үстел", "Электр жабдықтары", "Оптика жинағы"],
    description: "Тәжірибелік зертханамен жабдықталған физика кабинеті.",
  },
  {
    id: "r-canteen",
    floor: 1,
    name: "Мектеп асханасы",
    type: "facility",
    equipment: ["Ыстық тамақ тарату орны", "120 орынды үстелдер", "Тазалық бұрышы"],
    description: "Оқушылар мен мұғалімдерге арналған 1-қабаттағы асхана.",
  },
  {
    id: "r-library",
    floor: 1,
    name: "Кітапхана және оқу залы",
    type: "facility",
    equipment: ["Электронды каталог", "Оқу залы", "Көркем әдебиет қоры"],
    description: "Тыныш оқу және кітап алу аймағы.",
  },
  {
    id: "r-med",
    floor: 1,
    name: "Медициналық пункт",
    type: "facility",
    equipment: ["Алғашқы көмек қобдишасы", "Бой-салмақ өлшеуіш", "Дәрігер кабинеті"],
    description: "Мектеп медбикесінің кабинеті (кіреберіс жанында).",
  },
  {
    id: "r-gym",
    floor: 1,
    name: "Үлкен спортзал",
    type: "facility",
    equipment: ["Баскетбол сақиналары", "Волейбол торы", "Гимнастикалық қабырға"],
    description: "Дене шынықтыру сабақтары мен спорттық жарыстар орны.",
  },

  // 2nd Floor
  {
    id: "r204",
    floor: 2,
    name: "204-кабинет",
    subject: "Математика және геометрия",
    teacher: "Ә. Нұрланова",
    type: "classroom",
    equipment: ["Сенсорлы тақта", "Геометриялық фигуралар", "Проектор"],
    description: "2-қабат орталық дәлізінде орналасқан негізгі математика кабинеті.",
  },
  {
    id: "r-teachers",
    floor: 2,
    name: "Мұғалімдер бөлмесі",
    type: "admin",
    equipment: ["Жұмыс компьютерлері", "Кеңес үстелі", "Принтер / Сканер"],
    description: "Педагогикалық ұжымның демалыс және әдістемелік дайындық орны.",
  },
  {
    id: "r-director",
    floor: 2,
    name: "Директор кабинеті",
    type: "admin",
    equipment: ["Қабылдау бөлмесі", "Кеңес өткізу үстелі"],
    description: "Мектеп басшысының жұмыс кабинеті.",
  },
  {
    id: "r-deputy",
    floor: 2,
    name: "Оқу ісі меңгерушісі (Завуч)",
    type: "admin",
    equipment: ["Кесте қабырғасы", "Мұғалімдермен жұмыс аймағы"],
    description: "Оқу процесін үйлестіру және бақылау кабинеті.",
  },

  // 3rd Floor
  {
    id: "r305",
    floor: 3,
    name: "305-кабинет",
    subject: "Информатика және робототехника",
    teacher: "Д. Қасымова",
    type: "classroom",
    equipment: ["16 дербес компьютер", "LEGO EV3 жинақтары", "3D-принтер", "Жоғары жылдамдықты Wi-Fi"],
    description: "Бағдарламалау және цифрлық сауаттылық кабинеті.",
  },
  {
    id: "r310",
    floor: 3,
    name: "310-кабинет",
    subject: "Химия және биология",
    type: "classroom",
    equipment: ["Сорғыш шкаф", "Микроскоптар жиынтығы", "Химиялық реактивтер"],
    description: "Жаратылыстану бағытындағы заманауи зертханалық кабинет.",
  },
  {
    id: "r-assembly",
    floor: 3,
    name: "Акт залы",
    type: "facility",
    equipment: ["Сахна", "Дыбыстық аппаратура", "Проектор экраны", "200 орын"],
    description: "Салтанатты жиындар, концерттер және конференциялар залы.",
  },
];

export function SchoolMapView() {
  const [activeFloor, setActiveFloor] = useState<1 | 2 | 3>(1);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("r101");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRooms = schoolRooms.filter((r) => {
    const matchesSearch =
      r.name.toLocaleLowerCase("kk").includes(searchTerm.toLocaleLowerCase("kk")) ||
      (r.subject && r.subject.toLocaleLowerCase("kk").includes(searchTerm.toLocaleLowerCase("kk"))) ||
      (r.teacher && r.teacher.toLocaleLowerCase("kk").includes(searchTerm.toLocaleLowerCase("kk")));
    return matchesSearch && r.floor === activeFloor;
  });

  const selectedRoom = schoolRooms.find((r) => r.id === selectedRoomId) ?? schoolRooms[0];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Top Controls: Floor switch & search */}
      <section className="demo-panel" style={{ padding: "16px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "14px" }}>
          <div>
            <h2 style={{ fontSize: "14px", fontWeight: 700, margin: 0 }}>Мектептің ішкі картасы</h2>
            <p className="panel-caption" style={{ margin: "4px 0 0" }}>Қабаттар, кабинеттер мен негізгі мектеп нысандарының навигациясы</p>
          </div>

          {/* Floor Tabs */}
          <div style={{ display: "flex", gap: "6px" }}>
            {([1, 2, 3] as const).map((floor) => (
              <button
                key={floor}
                type="button"
                onClick={() => {
                  setActiveFloor(floor);
                  const firstOnFloor = schoolRooms.find((r) => r.floor === floor);
                  if (firstOnFloor) setSelectedRoomId(firstOnFloor.id);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "7px 14px",
                  borderRadius: "6px",
                  border: activeFloor === floor ? "1px solid var(--blue)" : "1px solid #dfe5e1",
                  background: activeFloor === floor ? "var(--blue)" : "#fff",
                  color: activeFloor === floor ? "#fff" : "var(--ink)",
                  fontWeight: 650,
                  fontSize: "11px",
                  cursor: "pointer",
                }}
              >
                <Layers size={13} /> {floor}-қабат
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ position: "relative" }}>
          <Search size={15} color="#8a9896" style={{ position: "absolute", left: "12px", top: "12px" }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Кабинет, пән немесе мұғалім бойынша іздеу..."
            style={{
              width: "100%",
              height: "38px",
              paddingLeft: "36px",
              paddingRight: "12px",
              borderRadius: "6px",
              border: "1px solid #dfe5e1",
              fontSize: "11px",
              outline: "none",
            }}
          />
        </div>
      </section>

      {/* Main Map + Details Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 0.7fr", gap: "16px" }}>
        {/* Visual Map Layout */}
        <section className="demo-panel">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--ink)" }}>
              {activeFloor}-қабат жоспары (Схема)
            </span>
            <small style={{ color: "#7a8a88", fontSize: "9px" }}>Бөлмені таңдау үшін басыңыз</small>
          </div>

          {/* Grid Blueprint of the Floor */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "10px",
              background: "#f4f8f5",
              padding: "16px",
              borderRadius: "8px",
              border: "1px solid #e1e9e3",
              minHeight: "300px",
            }}
          >
            {filteredRooms.map((room) => {
              const isSelected = room.id === selectedRoomId;
              const isClass = room.type === "classroom";
              const isAdmin = room.type === "admin";

              return (
                <div
                  key={room.id}
                  onClick={() => setSelectedRoomId(room.id)}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: isSelected ? "2px solid var(--blue)" : "1px solid #d9e3dc",
                    background: isSelected ? "#eef6f5" : "#ffffff",
                    boxShadow: isSelected ? "0 4px 12px rgba(36, 107, 120, 0.15)" : "none",
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: "85px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between" }}>
                    <b style={{ fontSize: "11px", color: isSelected ? "var(--blue)" : "var(--ink)" }}>{room.name}</b>
                    <MapPin size={14} color={isSelected ? "var(--blue)" : "#9daaa7"} />
                  </div>

                  <div>
                    {room.subject && (
                      <span style={{ display: "block", fontSize: "9px", color: "#54686b", fontWeight: 550 }}>
                        {room.subject}
                      </span>
                    )}
                    <small style={{ fontSize: "8px", color: isClass ? "#2d755c" : isAdmin ? "#b5722a" : "#4c637a" }}>
                      {isClass ? "Оқу сыныбы" : isAdmin ? "Әкімшілік" : "Қызметтік орын"}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Corridor & Layout Navigation Cue */}
          <div style={{ marginTop: "12px", padding: "8px 12px", background: "#f8fbf9", borderRadius: "6px", fontSize: "9px", color: "#718381", display: "flex", alignItems: "center", gap: "8px" }}>
            <Info size={13} color="var(--blue)" />
            <span>Баспалдақтар дәліздің батыс және шығыс қанаттарында орналасқан. Қауіпсіздік шығу жолдары белгіленген.</span>
          </div>
        </section>

        {/* Room Detail Card */}
        <section className="demo-panel">
          <div style={{ borderBottom: "1px solid #edf1ee", paddingBottom: "12px", marginBottom: "14px" }}>
            <span className="source-chip" style={{ marginBottom: "8px" }}>
              {selectedRoom.floor}-қабат
            </span>
            <h3 style={{ margin: "0 0 4px", fontSize: "15px", fontWeight: 700 }}>{selectedRoom.name}</h3>
            {selectedRoom.subject && (
              <p style={{ margin: 0, fontSize: "11px", color: "var(--blue)", fontWeight: 600 }}>
                {selectedRoom.subject}
              </p>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {selectedRoom.teacher && (
              <div>
                <small style={{ color: "#7a8a88", fontSize: "9px", display: "block" }}>Жауапты мұғалім:</small>
                <b style={{ fontSize: "11px", color: "var(--ink)" }}>{selectedRoom.teacher}</b>
              </div>
            )}

            <div>
              <small style={{ color: "#7a8a88", fontSize: "9px", display: "block" }}>Сипаттамасы:</small>
              <p style={{ margin: "2px 0 0", fontSize: "11px", lineHeight: "1.6", color: "#54686b" }}>
                {selectedRoom.description}
              </p>
            </div>

            <div>
              <small style={{ color: "#7a8a88", fontSize: "9px", display: "block", marginBottom: "4px" }}>
                Жабдықталуы:
              </small>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                {selectedRoom.equipment.map((eq) => (
                  <span
                    key={eq}
                    style={{
                      padding: "3px 8px",
                      borderRadius: "4px",
                      background: "#edf4f1",
                      color: "#286772",
                      fontSize: "9px",
                      fontWeight: 550,
                    }}
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
