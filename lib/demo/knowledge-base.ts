import type { DocumentChunk, KnowledgeDocument } from "@/types/knowledge-base";

export const DEMO_KNOWLEDGE_DOCUMENTS: KnowledgeDocument[] = [
  {
    id: "demo-kb-rules", schoolId: "demo-school-001", uploadedBy: "demo-director", title: "Мектептің ішкі тәртіп ережелері",
    description: "Оқушылар мен ата-аналарға арналған күн тәртібі және қауіпсіздік нормалары.", fileName: "internal-rules.pdf", fileType: "PDF", fileSize: 482000,
    storagePath: "demo-school-001/demo-kb-rules/internal-rules.pdf", documentType: "SCHOOL_RULE", status: "READY", visibility: "SCHOOL",
    subjectId: null, classId: null, tags: ["тәртіп", "қауіпсіздік"], version: 2, createdAt: "2026-09-01T08:00:00.000Z", updatedAt: "2026-09-20T09:00:00.000Z", publishedAt: "2026-09-01T08:00:00.000Z",
  },
  {
    id: "demo-kb-calendar", schoolId: "demo-school-001", uploadedBy: "demo-director", title: "2026–2027 оқу жылының күнтізбесі",
    description: "Тоқсандардың басталу және аяқталу мерзімдері.", fileName: "academic-calendar.pdf", fileType: "PDF", fileSize: 326000,
    storagePath: "demo-school-001/demo-kb-calendar/academic-calendar.pdf", documentType: "CURRICULUM", status: "READY", visibility: "STUDENTS",
    subjectId: null, classId: null, tags: ["күнтізбе", "оқу жылы"], version: 1, createdAt: "2026-08-25T10:00:00.000Z", updatedAt: "2026-08-25T10:00:00.000Z", publishedAt: "2026-08-25T10:00:00.000Z",
  },
  {
    id: "demo-kb-parent-guide", schoolId: "demo-school-001", uploadedBy: "demo-deputy", title: "Ата-аналарға арналған цифрлық нұсқаулық",
    description: "MektepAI жүйесінде баланың оқу барысын қарау туралы.", fileName: "parent-guide.docx", fileType: "DOCX", fileSize: 184000,
    storagePath: "demo-school-001/demo-kb-parent-guide/parent-guide.docx", documentType: "GUIDE", status: "READY", visibility: "PARENTS",
    subjectId: null, classId: null, tags: ["ата-ана", "нұсқаулық"], version: 1, createdAt: "2026-09-10T07:30:00.000Z", updatedAt: "2026-09-10T07:30:00.000Z", publishedAt: "2026-09-10T07:30:00.000Z",
  },
  {
    id: "demo-kb-teacher-private", schoolId: "demo-school-001", uploadedBy: "demo-teacher", title: "Информатика пәнінің бөлім жоспары",
    description: "Мұғалімнің жұмыс материалы.", fileName: "informatics-plan.md", fileType: "MD", fileSize: 12000,
    storagePath: "demo-school-001/demo-kb-teacher-private/informatics-plan.md", documentType: "SUBJECT_MATERIAL", status: "READY", visibility: "PRIVATE",
    subjectId: "demo-subject-informatics", classId: "demo-class-8a", tags: ["информатика", "жоспар"], version: 1, createdAt: "2026-09-12T11:00:00.000Z", updatedAt: "2026-09-12T11:00:00.000Z", publishedAt: null,
  },
];

export const DEMO_KNOWLEDGE_CHUNKS: DocumentChunk[] = [
  { id: "demo-chunk-rules-0", documentId: "demo-kb-rules", chunkIndex: 0, content: "## Күн тәртібі\nОқушылар сабақ басталғанға дейін 10 минут бұрын мектепке келеді. Сабақ кезінде мектептің ішкі тәртібі мен қауіпсіздік талаптары сақталады.", tokenCount: 22, metadata: { pageNumber: 1, section: "Күн тәртібі" }, embedding: null, createdAt: "2026-09-01T08:00:00.000Z" },
  { id: "demo-chunk-rules-1", documentId: "demo-kb-rules", chunkIndex: 1, content: "## Қауіпсіздік\nМектеп аумағында қауіпсіздік нұсқаулықтарын орындау қажет. Келушілер мектепке кіргенде әкімшілікке тіркеледі.", tokenCount: 16, metadata: { pageNumber: 2, section: "Қауіпсіздік" }, embedding: null, createdAt: "2026-09-01T08:00:00.000Z" },
  { id: "demo-chunk-calendar-0", documentId: "demo-kb-calendar", chunkIndex: 0, content: "## Оқу мерзімдері\n2026–2027 оқу жылы төрт тоқсаннан тұрады. Бірінші тоқсан 2026 жылғы 1 қыркүйекте басталады.", tokenCount: 16, metadata: { pageNumber: 1, section: "Оқу мерзімдері" }, embedding: null, createdAt: "2026-08-25T10:00:00.000Z" },
  { id: "demo-chunk-parent-0", documentId: "demo-kb-parent-guide", chunkIndex: 0, content: "## Оқу барысын қарау\nАта-ана баланың бағалары мен қатысуын MektepAI жүйесіндегі жеке кабинеттен қарай алады. Қол жеткізу үшін ата-ана мен оқушы профилі байланыстырылуы керек.", tokenCount: 24, metadata: { pageNumber: 1, section: "Оқу барысын қарау" }, embedding: null, createdAt: "2026-09-10T07:30:00.000Z" },
  { id: "demo-chunk-private-0", documentId: "demo-kb-teacher-private", chunkIndex: 0, content: "# Python негіздері\n8-сыныпта алгоритм, айнымалы және шартты оператор тақырыптары қарастырылады.", tokenCount: 13, metadata: { pageNumber: null, section: "Python негіздері" }, embedding: null, createdAt: "2026-09-12T11:00:00.000Z" },
];