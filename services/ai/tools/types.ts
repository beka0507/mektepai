export type ToolResult = {
  recordType: string;
  summary: string;
  data: unknown;
  source: "demo" | "supabase";
  available: boolean;
};

export function emptyToolResult(recordType: string, summary: string, source: "demo" | "supabase" = "demo"): ToolResult {
  return { recordType, summary, data: null, source, available: false };
}
