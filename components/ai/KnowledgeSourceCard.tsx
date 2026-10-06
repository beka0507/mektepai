import Link from "next/link";
import { BookOpenText, FileText, ShieldCheck } from "lucide-react";
import type { KnowledgeSource } from "@/services/knowledge-base/sources";
import { formatDisplayDate } from "@/lib/format-date";

export function KnowledgeSourceCard({ source, href }: { source: KnowledgeSource; href?: string }) {
  const content = <>
    <span className="knowledge-source-icon"><FileText size={16} /></span>
    <span className="knowledge-source-body">
      <strong>{source.title}</strong>
      <span>{[source.pageNumber ? `Бет ${source.pageNumber}` : null, source.section, source.publicationDate ? formatDisplayDate(source.publicationDate) : null].filter(Boolean).join(" · ") || source.fileName}</span>
    </span>
    {source.verified ? <ShieldCheck size={15} aria-label="Мектеп көзі расталған" /> : <BookOpenText size={15} aria-label="Оқу материалы" />}
  </>;
  return href ? <Link className="knowledge-source-card" href={href}>{content}</Link> : <article className="knowledge-source-card">{content}</article>;
}