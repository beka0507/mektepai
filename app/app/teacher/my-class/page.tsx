import type { Metadata } from "next";
import { getTeacherMyClass } from "@/services/teachers/classes";
import { TeacherMyClassView } from "@/components/teacher/teacher-my-class-view";

export const metadata: Metadata = { title: "Менің сыныбым" };

export default async function MyClassPage() {
  const { data } = await getTeacherMyClass();

  if (!data) {
    return (
      <>
        <div className="demo-breadcrumb">Мұғалім / Менің сыныбым</div>
        <div className="demo-heading">
          <div>
            <h1>Менің сыныбым</h1>
            <p>Сынып жетекшілігі кеңістігі.</p>
          </div>
          <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
        </div>
        <p className="studio-empty">Сізге сынып жетекшілігі әлі бекітілмеген.</p>
      </>
    );
  }

  return (
    <>
      <div className="demo-breadcrumb">Мұғалім / Менің сыныбым</div>
      <div className="demo-heading">
        <div>
          <h1>{data.classInfo.name} сыныбы</h1>
          <p>Сынып жетекшісінің кеңістігі · {data.classInfo.studentCount} оқушы.</p>
        </div>
        <div className="demo-date">2026–2027 ОҚУ ЖЫЛЫ</div>
      </div>
      <TeacherMyClassView initialData={data} />
    </>
  );
}
