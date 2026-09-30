"use client";

import Link from "next/link";
import { useState } from "react";
import { Archive, ArrowUpRight, Check, CircleAlert, Download, FileText, LoaderCircle, Plus, Search, ShieldCheck, Trash2, Upload, X } from "lucide-react";
import type { KnowledgeBaseCatalog } from "@/services/knowledge-base/catalog";
import type { KnowledgeDocument, KnowledgeDocumentStatus, KnowledgeDocumentType, KnowledgeDocumentVisibility } from "@/types/knowledge-base";
import { KnowledgeSourceCard } from "@/components/ai/KnowledgeSourceCard";

const typeLabels: Record<KnowledgeDocumentType, string> = {
  SCHOOL_RULE: "Ереже", ANNOUNCEMENT: "Хабарландыру", CURRICULUM: "Оқу бағдарламасы", SUBJECT_MATERIAL: "Пән материалы",
  POLICY: "Саясат", FAQ: "Жиі қойылатын сұрақтар", EVENT: "Іс-шара", GUIDE: "Нұсқаулық", OTHER: "Басқа",
};
const visibilityLabels: Record<KnowledgeDocumentVisibility, string> = { SCHOOL: "Мектеп", TEACHERS: "Мұғалімдер", STUDENTS: "Оқушылар", PARENTS: "Ата-аналар", PRIVATE: "Жеке" };
const statusLabels: Record<KnowledgeDocumentStatus, string> = { UPLOADING: "Жүктелуде", PROCESSING: "Өңделуде", READY: "Дайын", FAILED: "Қате", ARCHIVED: "Мұрағат" };
const processSteps = ["Таңдау", "Жүктеу", "Өңдеу", "Мәтінді шығару", "Бөліктерге бөлу", "Индекстеу", "Дайын"];

type SearchResult = { documentId: string; documentTitle: string; chunkId: string; content: string; score: number; pageNumber: number | null; section: string | null; source: { fileName: string; documentType: KnowledgeDocumentType; publicationDate: string | null; visibility: KnowledgeDocumentVisibility; verified: boolean } };

export function KnowledgeBaseWorkspace({ role, initialDocuments, source, catalog }: { role: "TEACHER" | "DIRECTOR"; initialDocuments: KnowledgeDocument[]; source: "demo" | "supabase"; catalog: KnowledgeBaseCatalog }) {
  const [documents, setDocuments] = useState(initialDocuments);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState("");
  const [isSearchBusy, setIsSearchBusy] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState(-1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const headers = { "x-demo-role": role };
  const visibleDocuments = documents.filter((document) => {
    const normalized = query.trim().toLocaleLowerCase("kk");
    return (!normalized || `${document.title} ${document.description} ${document.fileName} ${document.tags.join(" ")}`.toLocaleLowerCase("kk").includes(normalized))
      && (!typeFilter || document.documentType === typeFilter)
      && (!statusFilter || document.status === statusFilter)
      && (!visibilityFilter || document.visibility === visibilityFilter);
  });

  async function performSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim()) { setSearchResults([]); return; }
    setIsSearchBusy(true);
    setSearchError("");
    try {
      const response = await fetch("/api/knowledge-base/search", { method: "POST", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify({ query, limit: 8 }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Іздеу орындалмады.");
      setSearchResults(result.results as SearchResult[]);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "Іздеу орындалмады.");
    } finally {
      setIsSearchBusy(false);
    }
  }

  async function refreshDocuments() {
    const response = await fetch("/api/knowledge-base", { headers });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Құжаттар жаңартылмады.");
    setDocuments(result.documents as KnowledgeDocument[]);
  }

  async function runAction(document: KnowledgeDocument, action: "publish" | "archive" | "reprocess" | "delete") {
    setBusyId(document.id);
    setActionError("");
    setNotice("");
    try {
      if (action === "delete" && !window.confirm(`«${document.title}» құжатын жоясыз ба?`)) return;
      const response = action === "delete"
        ? await fetch(`/api/knowledge-base/${document.id}`, { method: "DELETE", headers })
        : await fetch(`/api/knowledge-base/${document.id}`, { method: "POST", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify({ action }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Әрекет орындалмады.");
      await refreshDocuments();
      setNotice(action === "delete" ? "Құжат жойылды." : "Өзгеріс сақталды.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Әрекет орындалмады.");
    } finally {
      setBusyId(null);
    }
  }

  async function submitUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    if (!(file instanceof File) || file.size === 0) { setUploadError("Құжат файлын таңдаңыз."); return; }
    setUploading(true);
    setUploadError("");
    setUploadStep(1);
    const timer = window.setInterval(() => setUploadStep((current) => Math.min(current + 1, processSteps.length - 2)), 900);
    try {
      const response = await fetch("/api/knowledge-base", { method: "POST", headers, body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Құжат жүктелмеді.");
      window.clearInterval(timer);
      setUploadStep(result.document.status === "READY" ? processSteps.length - 1 : -2);
      await refreshDocuments();
      if (result.document.status !== "READY") throw new Error("Құжат индекстелмеді. Қайта өңдеуді қолданып көріңіз.");
      setNotice("Құжат жүктеліп, индекстелді.");
      window.setTimeout(() => { setUploadOpen(false); setUploadStep(-1); }, 650);
    } catch (error) {
      window.clearInterval(timer);
      setUploadStep(-2);
      setUploadError(error instanceof Error ? error.message : "Құжат жүктелмеді.");
    } finally {
      setUploading(false);
    }
  }

  const readyCount = documents.filter((document) => document.status === "READY").length;
  const processCount = documents.filter((document) => document.status === "PROCESSING" || document.status === "UPLOADING").length;
  const failedCount = documents.filter((document) => document.status === "FAILED").length;

  return <div className="knowledge-page">
    <div className="demo-breadcrumb">{role === "DIRECTOR" ? "Administration" : "Teacher"} / Knowledge Base</div>
    <header className="demo-heading knowledge-heading">
      <div><span className="knowledge-eyebrow">МЕКТЕП ҚҰЖАТТАРЫ</span><h1>Білім қоры</h1><p>Расталған мектеп материалдары және ортақ құжаттар.</p></div>
      <div className="knowledge-heading-actions"><span className={`knowledge-source-badge ${source}`}>{source === "demo" ? "DEMO ДЕРЕК" : "SUPABASE"}</span><button className="knowledge-primary" type="button" onClick={() => { setUploadOpen(true); setUploadStep(0); setUploadError(""); }}><Plus size={16} /> Құжат қосу</button></div>
    </header>

    <section className="knowledge-stats" aria-label="Құжат статистикасы">
      <article><span>Барлық құжат</span><strong>{documents.length}</strong><small>Мектеп қорында</small></article>
      <article><span>Индекстелген</span><strong>{readyCount}</strong><small>Іздеуге дайын</small></article>
      <article><span>Өңделуде</span><strong>{processCount}</strong><small>Құжат pipeline</small></article>
      <article><span>Қате</span><strong>{failedCount}</strong><small>Қайта өңдеу қажет</small></article>
    </section>

    {notice && <div className="knowledge-inline success" role="status"><Check size={15} />{notice}<button type="button" aria-label="Хабарламаны жабу" onClick={() => setNotice("")}><X size={14} /></button></div>}
    {actionError && <div className="knowledge-inline error" role="alert"><CircleAlert size={15} />{actionError}</div>}

    <section className="knowledge-search-panel">
      <form className="knowledge-search" onSubmit={performSearch}><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Атау, тег немесе құжат мәтіні бойынша іздеу" aria-label="Құжат іздеу" /><button type="submit" disabled={isSearchBusy}>{isSearchBusy ? <LoaderCircle className="knowledge-spin" size={16} /> : "Іздеу"}</button></form>
      <div className="knowledge-filters">
        <label><span>Түрі</span><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="">Барлық түрі</option>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label><span>Күйі</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">Барлық күй</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label><span>Көрінуі</span><select value={visibilityFilter} onChange={(event) => setVisibilityFilter(event.target.value)}><option value="">Барлық аудитория</option>{Object.entries(visibilityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        {(query || typeFilter || statusFilter || visibilityFilter) && <button className="knowledge-clear" type="button" onClick={() => { setQuery(""); setTypeFilter(""); setStatusFilter(""); setVisibilityFilter(""); setSearchResults([]); }}>Тазарту</button>}
      </div>
    </section>

    {searchError && <p className="knowledge-empty-error" role="alert">{searchError}</p>}
    {searchResults.length > 0 && <section className="knowledge-results"><div className="knowledge-section-title"><div><h2>Мәтін бойынша нәтижелер</h2><p>{searchResults.length} үзінді табылды</p></div><button type="button" onClick={() => setSearchResults([])} aria-label="Нәтижені жабу"><X size={16} /></button></div><div className="knowledge-source-list">{searchResults.map((result) => <KnowledgeSourceCard key={result.chunkId} source={{ documentId: result.documentId, title: result.documentTitle, pageNumber: result.pageNumber, section: result.section, publicationDate: result.source.publicationDate, documentType: result.source.documentType, fileName: result.source.fileName, verified: result.source.verified }} href={`${role === "DIRECTOR" ? "/app/director" : "/app/teacher"}/knowledge-base/${result.documentId}`} />)}</div></section>}

    <section className="knowledge-list-section">
      <div className="knowledge-section-title"><div><h2>Құжаттар</h2><p>Рөлге рұқсат етілген мектеп материалдары</p></div><span>{visibleDocuments.length} құжат</span></div>
      {visibleDocuments.length === 0 ? <div className="knowledge-empty"><span><FileText size={21} /></span><h3>{documents.length ? "Сәйкес құжат табылмады" : "Қор әзірше бос"}</h3><p>{documents.length ? "Іздеу немесе сүзгіні өзгертіп көріңіз." : "Мектепке қажет ресми материалды жүктеп бастаңыз."}</p>{documents.length === 0 && <button className="knowledge-secondary" onClick={() => setUploadOpen(true)}><Upload size={15} /> Құжат жүктеу</button>}</div> : <div className="knowledge-document-list">{visibleDocuments.map((document) => <article className="knowledge-document-row" key={document.id}>
        <span className={`knowledge-file-icon file-${document.fileType.toLowerCase()}`}><FileText size={18} /></span>
        <div className="knowledge-document-main"><Link href={`${role === "DIRECTOR" ? "/app/director" : "/app/teacher"}/knowledge-base/${document.id}`} className="knowledge-document-title">{document.title}<ArrowUpRight size={13} /></Link><p>{document.description || document.fileName}</p><div className="knowledge-document-meta"><span>{typeLabels[document.documentType]}</span><span>{document.fileName}</span><span>{(document.fileSize / 1024).toFixed(0)} KB</span></div></div>
        <div className="knowledge-row-badges"><span className={`knowledge-status status-${document.status.toLowerCase()}`}>{document.status === "PROCESSING" || document.status === "UPLOADING" ? <LoaderCircle size={12} className="knowledge-spin" /> : document.status === "FAILED" ? <CircleAlert size={12} /> : <Check size={12} />}{statusLabels[document.status]}</span><span className="knowledge-visibility"><ShieldCheck size={12} />{visibilityLabels[document.visibility]}</span></div>
        <div className="knowledge-document-actions"><a href={`/api/knowledge-base/${document.id}/file`} title="Файлды ашу" aria-label="Файлды ашу"><Download size={15} /></a>
          {document.status === "FAILED" && <button type="button" title="Қайта өңдеу" aria-label="Қайта өңдеу" disabled={busyId === document.id} onClick={() => runAction(document, "reprocess")}><LoaderCircle size={15} /></button>}
          {document.status === "READY" && !document.publishedAt && role === "DIRECTOR" && <button type="button" title="Жариялау" aria-label="Жариялау" disabled={busyId === document.id} onClick={() => runAction(document, "publish")}><Check size={15} /></button>}
          {document.status !== "ARCHIVED" && <button type="button" title="Мұрағаттау" aria-label="Мұрағаттау" disabled={busyId === document.id} onClick={() => runAction(document, "archive")}><Archive size={15} /></button>}
          <button type="button" title="Жою" aria-label="Жою" disabled={busyId === document.id} onClick={() => runAction(document, "delete")}><Trash2 size={15} /></button>
        </div>
      </article>)}</div>}
    </section>

    {uploadOpen && <div className="knowledge-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !uploading) setUploadOpen(false); }}><section className="knowledge-modal" role="dialog" aria-modal="true" aria-labelledby="knowledge-upload-title"><header><div><span className="knowledge-eyebrow">ЖАҢА МАТЕРИАЛ</span><h2 id="knowledge-upload-title">Құжат жүктеу</h2></div><button type="button" aria-label="Терезені жабу" onClick={() => setUploadOpen(false)} disabled={uploading}><X size={17} /></button></header>
      {uploadStep >= 0 && <ol className="knowledge-process" aria-label="Өңдеу кезеңдері">{processSteps.map((step, index) => <li key={step} className={uploadStep === index ? "active" : uploadStep > index ? "complete" : ""}><span>{uploadStep > index ? <Check size={11} /> : index + 1}</span>{step}</li>)}</ol>}
      {uploadStep === -2 && <div className="knowledge-inline error" role="status"><CircleAlert size={15} />Өңдеу аяқталмады. Себебін қарап, файлды қайта таңдаңыз.</div>}
      <form className="knowledge-upload-form" onSubmit={submitUpload}>
        <label>Құжат атауы<input name="title" required maxLength={180} placeholder="Мысалы, Ішкі тәртіп ережелері" /></label>
        <label>Сипаттамасы<textarea name="description" maxLength={2000} rows={3} placeholder="Құжат мазмұны туралы қысқаша" /></label>
        <div className="knowledge-form-grid"><label>Құжат түрі<select name="documentType" defaultValue={role === "TEACHER" ? "SUBJECT_MATERIAL" : "SCHOOL_RULE"}>{Object.entries(typeLabels).filter(([value]) => role === "DIRECTOR" || value === "SUBJECT_MATERIAL").map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Көрінуі<select name="visibility" defaultValue={role === "TEACHER" ? "TEACHERS" : "SCHOOL"}>{Object.entries(visibilityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
        <div className="knowledge-form-grid"><label>Пән<select name="subjectId" defaultValue=""><option value="">Пән таңдалмаған</option>{catalog.subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label><label>Сынып<select name="classId" defaultValue=""><option value="">Сынып таңдалмаған</option>{catalog.classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>)}</select></label></div>
        <label>Тегтер<input name="tags" placeholder="ережелер, қауіпсіздік" /></label>
        <label className="knowledge-file-picker"><Upload size={17} /><span>PDF, DOCX, TXT немесе MD · 25 МБ дейін</span><input name="file" type="file" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown" required /></label>
        {uploadError && <p className="knowledge-form-error" role="alert">{uploadError}</p>}
        <footer><button className="knowledge-secondary" type="button" onClick={() => setUploadOpen(false)} disabled={uploading}>Болдырмау</button><button className="knowledge-primary" type="submit" disabled={uploading}>{uploading ? <><LoaderCircle size={15} className="knowledge-spin" /> Өңделуде</> : <><Upload size={15} /> Жүктеу</>}</button></footer>
      </form></section></div>}
  </div>;
}