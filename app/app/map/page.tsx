import type { Metadata } from "next";
import { SchoolMapView } from "@/components/map/school-map-view";

export const metadata: Metadata = {
  title: "Мектеп картасы — MektepAI",
  description: "Мектептің 1, 2, 3-қабаттарының ішкі навигациясы және кабинеттер тізімі",
};

export default function MapPage() {
  return (
    <div>
      <div className="demo-breadcrumb" style={{ marginBottom: "12px" }}>
        Басты бет / Мектеп картасы
      </div>
      <SchoolMapView />
    </div>
  );
}
