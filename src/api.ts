// 서버(app.py) 연결 — @gradio/client 한 개를 계속 재사용해야 일시정지·서술형 채점 상태가 유지됨
import { Client } from "@gradio/client";

const KEY = "serverUrl";
// 기본: 웹 화면과 같은 주소 (vite 가 모델 서버로 넘겨줌)
const DEFAULT_URL = (import.meta.env.VITE_SERVER_URL as string | undefined) || window.location.origin;

export function getServerUrl(): string {
  try {
    return localStorage.getItem(KEY) || DEFAULT_URL;
  } catch {
    return DEFAULT_URL;
  }
}

export function setServerUrl(url: string) {
  try {
    if (url.trim()) localStorage.setItem(KEY, url.trim());
    else localStorage.removeItem(KEY);
  } catch {
    /* 저장 실패는 무시 */
  }
  connection = null;
}

let connection: Promise<Client> | null = null;

function client(): Promise<Client> {
  if (!connection) {
    connection = Client.connect(getServerUrl()).catch((e) => {
      connection = null; // 다음 호출에서 다시 연결 시도
      throw e;
    });
  }
  return connection;
}

/** 한 번에 결과가 오는 API */
export async function call<T>(endpoint: string, payload: Record<string, unknown> = {}): Promise<T> {
  const c = await client();
  const r = await c.predict(endpoint, payload);
  return (r.data as unknown[])[0] as T;
}

/** 결과가 여러 번 나눠 오는 API (문답 스트리밍) */
export async function* stream<T>(endpoint: string, payload: Record<string, unknown> = {}): AsyncGenerator<T> {
  const c = await client();
  const job = c.submit(endpoint, payload);
  for await (const msg of job) {
    if (msg.type === "data") yield (msg.data as unknown[])[0] as T;
    if (msg.type === "status" && msg.stage === "error") {
      const m = msg.message;
      throw new Error(typeof m === "string" && m ? m : "서버 오류");
    }
  }
}

// ---- 서버 응답 모양 (app.py 와 같음) ------------------------------------------------
export type Status = "generating" | "paused" | "done" | "error" | "loading";

export interface Health {
  model: "loading" | "ready" | "mock" | "error";
  error: string | null;
  search: string;
  base_model: string;
  lora: string | null;
  mock: boolean;
  device: string;
  dtype: string | null;
  textbook_pages: number;
  statements: number;
  max_new_tokens: number;
}

export interface Source {
  ref: string;
  section: string;
  page: number;
  score: number;
}

export interface ChatChunk {
  status: Status;
  kind?: "answer" | "command";
  text?: string;
  error?: string;
  subject?: { subject: string; subarea: string | null };
  sources?: Source[];
}

export interface EssayQuestion {
  status: Status;
  error?: string;
  question: string;
  source: string;
  kind: string;
  name: string;
  threshold_percent: number;
}

export interface EssayResult {
  status: Status;
  error?: string;
  verdict: "정답" | "오답";
  match_percent: number;
  threshold_percent: number;
  compared_with: string;
  missing: string[];
  model_answer_en: string | null;
  answer_en: string | null;
  feedback: string;
  source: string;
  detail: { semantic_scaled: number; keyword: number; rougeL: number };
}




export interface GradeResult {
  status: Status;
  error?: string;
  input: string;
  is_korean: boolean;
  translation: string;
  translation_engine: string;
  glossary_terms: [string, string][];
  reference: string;
  reference_ref: string;
  reference_section: string;
  score: number;
  grade: string;
  detail: { semantic_scaled: number; keyword: number; rougeL: number; keywords_found: string[]; keywords_missing: string[] };
  feedback: string;
  hits: { ref: string; section: string; score: number }[];
}

export interface AnalyzeResult {
  status: Status;
  error?: string;
  locations: { ref: string; section: string; range: string; score: number }[];
  concepts: { ko: string; en: string; source: string; definition?: string }[];
  free_text: string[];
  purpose: { bloom: string; bloom_level: number; purpose: string };
  item: { a: number; b: number; c: number; part: string; type: string };
  difficulty: { p_correct: number; label: string };
  population: { source: string; summary: { n: number } };
  chart: { ability_hist: { counts: number[]; edges: number[] }; p_curve: { theta: number[]; p: number[] }; item_b: number };
}

export interface SubjectResult {
  status: Status;
  error?: string;
  subject: string;
  subarea: string | null;
  ranking: [string, number][];
  evidence: [string, number][];
}

export interface FusionTask {
  status: Status;
  error?: string;
  subject: { subject: string; subarea: string | null };
  main_subject: string;
  partner: string;
  skill: string;
  instruction: string;
  rubric: string[];
  prompt: string;
  terms: string[];
  vocab?: { term: string; ko: string; definition: string }[];
  source: string;
}

export interface FusionResult {
  status: Status;
  error?: string;
  partner: string;
  total: number;
  fusion_skill: number;
  content: number | null;
  detail: Record<string, number>;
  notes: string[];
}

/** 파일 → base64 (서버로 보낼 때) */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("파일을 읽지 못했습니다."));
    r.readAsDataURL(file);
  });
}

export interface HandwritingItem {
  bbox: number[];
  raw: string;
  text: string;
  confidence: number;
  symbol_cnn: [string, number][] | null;
  near_textbook: string;
}

export interface HandwritingResult {
  status: Status;
  error?: string;
  demo: boolean;
  pages: { pdf_page: number; textbook_page: string | null; section: string; match: string; method: string;
    items: HandwritingItem[]; image: string }[];
  summary: string;
  seconds: number;
}

export interface FormulaError {
  no?: number;
  type: string;
  message: string;
  bbox?: number[];
  maybe_ocr_confusion: boolean;
}

export interface FormulaResult {
  status: Status;
  error?: string;
  score: number;
  verdict: "정답" | "부분 정답" | "오답";
  lines: { line: number; latex: string; tokens: string[]; ocr_confidence: number | null; kind: string[];
    matches: { ref: string; section: string; header: string; text: string; context: string; similarity: number }[];
    reference_source: string; score: number; errors: FormulaError[] }[];
  image_quality: { ok: boolean; issues: string[] };
  annotated_image: string;
  explanation: string;
  seconds: number;
}

export interface FormulaSample {
  status: Status;
  error?: string;
  image: string;
  question: string;
}
