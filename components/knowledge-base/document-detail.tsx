"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Archive, Check, CircleAlert, Download, FileText, LoaderCircle, RotateCw, Save, ShieldCheck, Trash2 } from "lucide-react";
import { formatDisplayDate } from "@/lib/format-date";
import type { KnowledgeBaseCatalog } from "@/services/knowledge-base/catalog";
import type { DocumentChunk, KnowledgeDocument, KnowledgeDocumentType, KnowledgeDocumentVisibility } from "@/types/knowledge-base";

const typeLabels: Record<KnowledgeDocumentType, string> = { SCHOOL_RULE: "Ереже", ANNOUNCEMENT: "Хабарландыру", CURRICULUM: "Оқу бағдарламасы", SUBJECT_MATERIAL: "Пән материалы", POLICY: "Саясат", FAQ: "Жиі қойылатын сұрақтар", EVENT: "Іс-шара", GUIDE: "Нұсқаулық", OTHER: "Басқа" };
const visibilityLabels: Record<KnowledgeDocumentVisibility, string> = { SCHOOL: "Мектеп", TEACHERS: "Мұғалімдер", STUDENTS: "Оқушылар", PARENTS: "Ата-аналар", PRIVATE: "Жеке" };

export function KnowledgeDocumentDetail({ role, document: initialDocument, chunks, catalog, canManage }: { role: "TEACHER" | "DIRECTOR"; document: KnowledgeDocument; chunks: DocumentChunk[]; catalog: KnowledgeBaseCatalog; canManage: boolean }) {
  const router = useRouter();
  const [document, setDocument] = useState(initialDocument);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const base = role === "DIRECTOR" ? "/app/director" : "/app/teacher";

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/knowledge-base/${document.id}`, {
        method: "PATCH", headers: { "x-demo-role": role, "content-type": "application/json" }, body: JSON.stringify({
          title: data.get("title"), description: data.get("description"), documentType: data.get("documentType"), visibility: data.get("visibility"),
          subjectId: data.get("subjectId") || null, classId: data.get("classId") || null,
          tags: String(data.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Құжат сақталмады.");
      setDocument(result.document as KnowledgeDocument); setNotice("Өзгерістер сақталды.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Құжат сақталмады."); }
    finally { setBusy(false); }
  }

  async function action(name: "publish" | "archive" | "reprocess" | "delete") {
    setBusy(true); setError(""); setNotice("");
    try {
      if (name === "delete" && !window.confirm(`«${document.title}» құжатын жоясыз ба?`)) return;
      const response = name === "delete"
        ? await fetch(`/api/knowledge-base/${document.id}`, { method: "DELETE", headers: { "x-demo-role": role } })
        : await fetch(`/api/knowledge-base/${document.id}`, { method: "POST", headers: { "x-demo-role": role, "content-type": "application/json" }, body: JSON.stringify({ action: name }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Әрекет орындалмады.");
      if (name === "delete") { router.push(`${base}/knowledge-base`); return; }
      setDocument(result.document as KnowledgeDocument); setNotice("Әрекет орындалды.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Әрекет орындалмады."); }
    finally { setBusy(false); }
  }

  return <div className="knowledge-page">
    <div className="demo-breadcrumb"><Link href={`${base}/knowledge-base`}>Білім қоры</Link> / Құжат</div>
    <header className="demo-heading knowledge-heading"><div><span className="knowledge-eyebrow">{typeLabels[document.documentType]}</span><h1>{document.title}</h1><p>{document.fileName} · {formatDisplayDate(document.createdAt)}</p></div><div className="knowledge-heading-actions"><Link className="knowledge-secondary" href={`${base}/knowledge-base`}><ArrowLeft size={15} /> Артқа</Link><a className="knowledge-secondary" href={`/api/knowledge-base/${document.id}/file`}><Download size={15} /> Файлды ашу</a></div></header>
    {error && <div className="knowledge-inline error" role="alert"><CircleAlert size={15} />{error}</div>}{notice && <div className="knowledge-inline success" role="status"><Check size={15} />{notice}</div>}
    <div className="knowledge-detail-grid">
      <section className="knowledge-detail-main"><div className="knowledge-section-title"><div><h2>Мәтін үзінділері</h2><p>{chunks.length} іздеу фрагменті</p></div><span className={`knowledge-status status-${document.status.toLowerCase()}`}>{document.status}</span></div>
        {chunks.length ? <div className="knowledge-chunks">{chunks.map((chunk) => <article className="knowledge-chunk" key={chunk.id}><div><span>ҮЗІНДІ {chunk.chunkIndex + 1}</span>{typeof chunk.metadata.pageNumber === "number" && <span>БЕТ {chunk.metadata.pageNumber}</span>}{typeof chunk.metadata.section === "string" && <span>{chunk.metadata.section}</span>}</div><p>{chunk.content}</p><small>{chunk.tokenCount} сөз</small></article>)}</div> : <div className="knowledge-empty compact"><FileText size={20} /><h3>{document.status === "FAILED" ? "Мәтінді өңдеу сәтсіз аяқталды" : "Мәтін әзірге жоқ"}</h3><p>Құжат индекстелген соң оның бөлімдері осында көрінеді.</p></div>}
      </section>
      <aside className="knowledge-detail-side"><section className="knowledge-detail-panel"><h2>Ақпарат</h2><dl><div><dt>Күйі</dt><dd>{document.status}</dd></div><div><dt>Көрінуі</dt><dd>{visibilityLabels[document.visibility]}</dd></div><div><dt>Нұсқасы</dt><dd>{document.version}</dd></div><div><dt>Жарияланған</dt><dd>{document.publishedAt ? formatDisplayDate(document.publishedAt) : "Жарияланбаған"}</dd></div><div><dt>Файл өлшемі</dt><dd>{(document.fileSize / 1024).toFixed(0)} KB</dd></div><div><dt>Іздеу</dt><dd><ShieldCheck size={13} /> {document.status === "READY" ? "Индекстелген" : "Дайын емес"}</dd></div></dl><div className="knowledge-tag-list">{document.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        {canManage && <div className="knowledge-detail-actions">{document.status === "FAILED" && <button type="button" onClick={() => action("reprocess")} disabled={busy}><RotateCw size={14} /> Қайта өңдеу</button>}{document.status === "READY" && !document.publishedAt && role === "DIRECTOR" && <button type="button" onClick={() => action("publish")} disabled={busy}><Check size={14} /> Жариялау</button>}{document.status !== "ARCHIVED" && <button type="button" onClick={() => action("archive")} disabled={busy}><Archive size={14} /> Мұрағаттау</button>}<button className="danger" type="button" onClick={() => action("delete")} disabled={busy}><Trash2 size={14} /> Жою</button></div>}
      </section></aside>
    </div>
    {canManage && <section className="knowledge-edit-panel"><div className="knowledge-section-title"><div><h2>Метадеректер</h2><p>Құжаттың аудиториясы мен жіктелуін өзгертіңіз</p></div></div><form className="knowledge-upload-form" onSubmit={save}><label>Атауы<input name="title" defaultValue={document.title} required maxLength={180} /></label><label>Сипаттамасы<textarea name="description" defaultValue={document.description} rows={3} maxLength={2000} /></label><div className="knowledge-form-grid"><label>Түрі<select name="documentType" defaultValue={document.documentType}>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Көрінуі<select name="visibility" defaultValue={document.visibility}>{Object.entries(visibilityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div><div className="knowledge-form-grid"><label>Пән<select name="subjectId" defaultValue={document.subjectId ?? ""}><option value="">Таңдалмаған</option>{catalog.subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label><label>Сынып<select name="classId" defaultValue={document.classId ?? ""}><option value="">Таңдалмаған</option>{catalog.classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>)}</select></label></div><label>Тегтер<input name="tags" defaultValue={document.tags.join(", ")} /></label><button className="knowledge-primary" type="submit" disabled={busy}>{busy ? <LoaderCircle className="knowledge-spin" size={15} /> : <Save size={15} />} Сақтау</button></form></section>}
  </div>;
}