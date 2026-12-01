import { useState } from "react";
import { call } from "./api";

/** 한 번에 결과가 오는 API 호출 + 로딩/오류 상태 */
export default function useRequest<T extends { status: string; error?: string }>() {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run(endpoint: string, payload: Record<string, unknown>) {
    setLoading(true);
    setError("");
    try {
      const r = await call<T>(endpoint, payload);
      if (r.status !== "done") throw new Error(r.error || "요청을 처리하지 못했습니다.");
      setData(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return { data, loading, error, run };
}
