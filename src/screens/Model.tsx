import type { Health } from "../api";

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div className="stack4">
      <dt className="mono sub">{k}</dt>
      <dd className="dd">{v}</dd>
    </div>
  );
}

export default function Model({ health }: { health: Health | null }) {
  const h = health;
  return (
    <div className="page">
      <div className="page-head">
        <div className="mono">Model label · Qwen2.5 + 교재 검색</div>
        <h1 className="display">MODEL</h1>
      </div>

      <section className="row gap48 wrap baseline">
        <div className="hero-number">1.5B</div>
        <p className="body lead-max">
          약 15억 개 파라미터의 언어모델이 Open Logic 교재에서 찾은 문단을 근거로 답합니다.
          {h?.lora ? " 교재 질문-답변으로 학습한 LoRA가 함께 적용되어 있습니다." : " 아직 LoRA 학습 결과는 적용하지 않은 상태입니다."}
        </p>
      </section>

      <section className="cols">
        <div className="stack24">
          <h2 className="h2">기반 모델</h2>
          <dl className="stack20">
            <Item k="BASE" v={h?.base_model ?? "Qwen/Qwen2.5-1.5B-Instruct"} />
            <Item k="TYPE" v="Causal Language Model" />
            <Item k="STRUCTURE" v="Transformer Decoder · 28층" />
            <Item k="DEVICE" v={h ? `${h.device}${h.dtype ? ` · ${h.dtype}` : ""}` : "—"} />
          </dl>
        </div>
        <div className="stack24">
          <h2 className="h2">미세조정</h2>
          <dl className="stack20">
            <Item k="LORA" v={h?.lora ?? "아직 없음"} />
            <Item k="RANK · ALPHA" v="r = 8 · α = 16" />
            <Item k="TARGET" v="q_proj · v_proj" />
            <Item k="LOSS" v="Cross-Entropy" />
          </dl>
        </div>
        <div className="stack24">
          <h2 className="h2">교재 검색</h2>
          <dl className="stack20">
            <Item k="SOURCE" v="The Open Logic Text" />
            <Item k="PAGES" v={h ? `${h.textbook_pages}쪽` : "—"} />
            <Item k="STATEMENTS" v={h ? `정의·정리 ${h.statements}개` : "—"} />
            <Item k="SEARCH" v={!h ? "—" : h.search === "dense" ? "의미 검색 + 키워드" : "키워드 검색 (TF-IDF)"} />
          </dl>
        </div>
      </section>
    </div>
  );
}
