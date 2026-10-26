type FastApiErrorItem = {
  msg?: string;
  loc?: unknown[];
};

export function parseApiErrorBody(body: unknown, fallback: string): string {
  if (typeof body === "object" && body !== null) {
    const record = body as { detail?: string | FastApiErrorItem[] };
    if (typeof record.detail === "string") {
      return record.detail;
    }
    if (Array.isArray(record.detail) && record.detail.length > 0) {
      const first = record.detail[0];
      if (typeof first?.msg === "string") {
        return first.msg;
      }
    }
  }
  return fallback;
}