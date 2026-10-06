import type { Metadata } from "next";
import { getParentChildren } from "@/services/parents/overview";
import { ParentLinkRequestForm } from "@/components/parent/parent-link-request-form";

export const metadata: Metadata = { title: "Балаларым" };

export default async function ParentChildrenPage() {
  const { children } = await getParentChildren();

  return (
    <>
      <div className="demo-breadcrumb">Ата-ана / Балаларым</div>
      <div className="demo-heading">
        <div>
          <h1>Балаларым</h1>
          <p>Расталған балалардың оқу үлгерімі, кестесі мен қатысу шолуы.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <ParentLinkRequestForm initialChildren={children} />
    </>
  );
}
