import { getParentChildOverview, getParentChildren } from "@/services/parents/overview";
import type { ParentChild, ParentChildOverview } from "@/types/parent";

/** Single, permission-checked path to a parent's child data: only the first APPROVED link is
 * used (matches existing parent pages), never an arbitrary/unapproved student id. */
export async function getApprovedChildOverview(targetStudentId?: string): Promise<{
  child: ParentChild | null;
  overview: ParentChildOverview | null;
  denied?: boolean;
}> {
  const { children } = await getParentChildren();
  if (targetStudentId) {
    const matched = children.find((item) => item.student.userId === targetStudentId);
    if (!matched || matched.status !== "APPROVED") {
      return { child: null, overview: null, denied: true };
    }
    const { overview } = await getParentChildOverview(matched.student.userId);
    return { child: matched, overview, denied: false };
  }
  const child = children.find((item) => item.status === "APPROVED") ?? null;
  if (!child) return { child: null, overview: null, denied: false };
  const { overview } = await getParentChildOverview(child.student.userId);
  return { child, overview, denied: false };
}
