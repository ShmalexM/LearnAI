"use client";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { CONCEPTS, GLOSSARY, CLUSTERS } from "@/lib/data";

function parseHash() {
  if (typeof window === "undefined") return { view: "home" };
  const h = (window.location.hash || "#/").replace(/^#/, "");
  const parts = h.split("/").filter(Boolean);
  if (parts.length === 0) return { view: "home" };
  if (parts[0] === "map") return { view: "map" };
  if (parts[0] === "path") return { view: "path" };
  if (parts[0] === "glossary") return { view: "glossary" };
  if (parts[0] === "c" && parts[1]) return { view: "concept", id: parts[1] };
  return { view: "home" };
}
function go(hash) { window.location.hash = hash; }

function renderRich(html, onGloss) {
  const parts = [];
  let i = 0, key = 0;
  const re = /<(gloss|a|b|em|code)([^>]*)>([\s\S]*?)<\/\1>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (m.index > i) parts.push(html.slice(i, m.index));
    const tag = m[1], attrs = m[2], inner = m[3];
    if (tag === "gloss") {
      const term = (attrs.match(/term="([^"]+)"/) || [])[1];
      parts.push(<span key={key++} className="gloss" onClick={(e) => { e.stopPropagation(); onGloss(term, e.currentTarget); }}>{inner}</span>);
    } else if (tag === "a") {
      const route = (attrs.match(/data-route="([^"]+)"/) || [])[1];
      parts.push(<a key={key++} className="ilink" href={route || "#"} onClick={(e)=>{ if(route){ e.preventDefault(); window.location.hash = route.replace(/^#/, ""); }}}>{inner}</a>);
    } else if (tag === "b") {
      parts.push(<b key={key++}>{inner}</b>);
    } else if (tag === "em") {
      parts.push(<em key={key++}>{inner}</em>);
    } else if (tag === "code") {
      parts.push(<code key={key++}>{inner}</code>);
    }
    i = m.index + m[0].length;
  }
  if (i < html.length) parts.push(html.slice(i));
  return parts;
}

const DiagramBox = ({ x, y, w, h, title, sub, hi, mono }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={hi ? "var(--hi)" : "var(--paper)"} stroke="var(--ink)" strokeWidth="1.2" />
    <text x={x + w/2} y={y + 22} textAnchor="middle" fontFamily="var(--serif)" fontWeight="500" fontSize="14" fill="var(--ink)">{title}</text>
    {sub && <text x={x + w/2} y={y + h/2 + 12} textAnchor="middle" fontFamily={mono ? "var(--mono)" : "var(--sans)"} fontSize="11" fill="var(--muted)">{sub}</text>}
  </g>
);
const Arrow = ({ x1, y1, x2, y2, label }) => {
  const id = `ar-${x1}-${y1}-${x2}-${y2}`;
  return (
    <g>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink)" />
        </marker>
      </defs>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeWidth="1.2" markerEnd={`url(#${id})`} />
      {label && <text x={(x1+x2)/2} y={(y1+y2)/2 - 6} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--muted)">{label}</text>}
    </g>
  );
};

const DIAGRAMS = {
  "prompt-anatomy": {
    cap: "Fig. 01.1 · Five ingredients of a reliable prompt",
    render: () => (
      <svg viewBox="0 0 800 240" className="dsvg">
        {[
          { t: "Role",        s: "Who the model is" },
          { t: "Task",        s: "What to do" },
          { t: "Constraints", s: "Length, tone, rules" },
          { t: "Examples",    s: "2–5 done samples" },
          { t: "Output",      s: "Format demanded" },
        ].map((b, i) => (
          <DiagramBox key={i} x={20 + i*155} y={60} w={140} h={120} title={b.t} sub={b.s} hi={i===2} />
        ))}
        <text x="400" y="220" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">stack these in any prompt for repeatable output</text>
      </svg>
    ),
  },
  "multimodal-inputs": {
    cap: "Fig. 02.1 · One model, many input types",
    render: () => (
      <svg viewBox="0 0 800 260" className="dsvg">
        {[
          { t: "Text",  s: "prompt + docs", y: 30 },
          { t: "Image", s: "photo · chart · screenshot", y: 90 },
          { t: "Audio", s: "speech · meeting recording", y: 150 },
          { t: "Video", s: "screen capture · clip", y: 210 },
        ].map((b, i) => (
          <DiagramBox key={i} x={30} y={b.y - 15} w={220} h={40} title={b.t} sub={b.s} />
        ))}
        <DiagramBox x={430} y={80} w={240} h={100} title="Multimodal Model" sub="reasons across all inputs" hi />
        {[15, 75, 135, 195].map((y, i) => (
          <Arrow key={i} x1={250} y1={y + 15} x2={430} y2={130} />
        ))}
        <DiagramBox x={700} y={100} w={80} h={60} title="Answer" />
        <Arrow x1={670} y1={130} x2={700} y2={130} />
      </svg>
    ),
  },
  "rag-loop": {
    cap: "Fig. 03.1 · The retrieval-augmented loop",
    render: () => (
      <svg viewBox="0 0 800 220" className="dsvg">
        <DiagramBox x={20}  y={60} w={200} h={100} title="1 · Question" sub="What's our refund policy?" />
        <DiagramBox x={290} y={60} w={220} h={100} title="2 · Retrieve" sub="vector search → top 5 snippets" hi />
        <DiagramBox x={580} y={60} w={200} h={100} title="3 · Generate" sub="LLM answers using snippets" />
        <Arrow x1={220} y1={110} x2={290} y2={110} />
        <Arrow x1={510} y1={110} x2={580} y2={110} />
        <text x="400" y="200" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">step 2 turns docs into evidence the model can quote</text>
      </svg>
    ),
  },
  "mcp-shape": {
    cap: "Fig. 04.1 · Many apps × many models, via one protocol",
    render: () => (
      <svg viewBox="0 0 800 280" className="dsvg">
        {[
          { t: "IDE",        y: 30  },
          { t: "Chat app",   y: 100 },
          { t: "Analytics",  y: 170 },
        ].map((b, i) => <DiagramBox key={i} x={30} y={b.y} w={160} h={50} title={b.t} sub="MCP client" />)}
        <DiagramBox x={290} y={110} w={220} h={60} title="MCP" sub="standard message format" hi />
        {[
          { t: "Postgres",   y: 30  },
          { t: "Filesystem", y: 100 },
          { t: "Stripe",     y: 170 },
        ].map((b, i) => <DiagramBox key={i} x={610} y={b.y} w={160} h={50} title={b.t} sub="MCP server" />)}
        {[55, 125, 195].map((y, i) => <Arrow key={`l${i}`} x1={190} y1={y} x2={290} y2={140} />)}
        {[55, 125, 195].map((y, i) => <Arrow key={`r${i}`} x1={510} y1={140} x2={610} y2={y} />)}
        <text x="400" y="260" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">M + N integrations, not M × N</text>
      </svg>
    ),
  },
  "agent-loop": {
    cap: "Fig. 05.1 · The agent loop",
    render: () => (
      <svg viewBox="0 0 800 280" className="dsvg">
        <DiagramBox x={40}  y={40}  w={180} h={80} title="1 · Plan" sub="what's the next step?" />
        <DiagramBox x={290} y={40}  w={180} h={80} title="2 · Act"  sub="call a tool" hi />
        <DiagramBox x={540} y={40}  w={180} h={80} title="3 · Observe" sub="what came back?" />
        <DiagramBox x={290} y={170} w={180} h={80} title="4 · Decide" sub="done? loop? give up?" />
        <Arrow x1={220} y1={80}  x2={290} y2={80} />
        <Arrow x1={470} y1={80}  x2={540} y2={80} />
        <Arrow x1={630} y1={120} x2={470} y2={180} />
        <Arrow x1={290} y1={210} x2={130} y2={120} label="loop" />
      </svg>
    ),
  },
  "acp-team": {
    cap: "Fig. 06.1 · Roles, hand-offs, termination",
    render: () => (
      <svg viewBox="0 0 800 240" className="dsvg">
        <DiagramBox x={40}  y={80} w={180} h={80} title="Researcher" sub="gathers sources" />
        <DiagramBox x={310} y={80} w={180} h={80} title="Writer" sub="drafts copy" hi />
        <DiagramBox x={580} y={80} w={180} h={80} title="Editor" sub="approves or rejects" />
        <Arrow x1={220} y1={120} x2={310} y2={120} label="sources" />
        <Arrow x1={490} y1={120} x2={580} y2={120} label="draft" />
        <Arrow x1={670} y1={160} x2={400} y2={200} label="reject → rewrite" />
        <text x="400" y="40" textAnchor="middle" fontFamily="var(--serif)" fontStyle="italic" fontSize="14" fill="var(--ink)">termination = editor approves</text>
      </svg>
    ),
  },
  "workflow-pipeline": {
    cap: "Fig. 07.1 · Trigger → pipeline → guardrails",
    render: () => (
      <svg viewBox="0 0 800 240" className="dsvg">
        <DiagramBox x={20}  y={80} w={140} h={80} title="Trigger" sub="cron · webhook · file" />
        <DiagramBox x={200} y={80} w={160} h={80} title="Step 1" sub="research agent" />
        <DiagramBox x={380} y={80} w={160} h={80} title="Step 2" sub="writer agent" hi />
        <DiagramBox x={560} y={80} w={160} h={80} title="Step 3" sub="human approve" />
        <DiagramBox x={270} y={200} w={280} h={32} title="Guardrails: cost cap · stop on error" />
        {[160, 360, 540].map((x, i) => <Arrow key={i} x1={x} y1={120} x2={x + 40} y2={120} />)}
        <text x="730" y="120" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">→ ship</text>
      </svg>
    ),
  },
  "tool-stack": {
    cap: "Fig. 08.1 · Output of each step → input of the next",
    render: () => (
      <svg viewBox="0 0 800 220" className="dsvg">
        {[
          { t: "Zoom",         s: "recording" },
          { t: "Whisper",      s: "transcribe" },
          { t: "Claude",       s: "summarize → JSON", hi: true },
          { t: "Slack",        s: "post summary" },
          { t: "Asana",        s: "push action items" },
        ].map((b, i) => (
          <DiagramBox key={i} x={20 + i*155} y={80} w={140} h={80} title={b.t} sub={b.s} hi={b.hi} />
        ))}
        {[160, 315, 470, 625].map((x, i) => <Arrow key={i} x1={x} y1={120} x2={x + 15} y2={120} />)}
        <text x="400" y="200" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">structured output between steps = no prose-parsing</text>
      </svg>
    ),
  },
  "integration-shape": {
    cap: "Fig. 09.1 · Inside the host app, a model call",
    render: () => (
      <svg viewBox="0 0 800 240" className="dsvg">
        <rect x="40" y="30" width="320" height="180" stroke="var(--ink)" strokeWidth="1.2" fill="var(--paper-2)" />
        <text x="200" y="55" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">HOST APP (CRM / CMS / TICKETING)</text>
        <DiagramBox x={60}  y={80} w={120} h={50} title="Context" sub="ticket + history" />
        <DiagramBox x={220} y={80} w={120} h={50} title="UI hook" sub={'"Brief me" button'} />
        <DiagramBox x={60}  y={150} w={280} h={40} title="Result writes back into host" hi />
        <DiagramBox x={450} y={80} w={180} h={120} title="Model API" sub="prompt + key" />
        <Arrow x1={340} y1={105} x2={450} y2={120} label="request" />
        <Arrow x1={450} y1={160} x2={340} y2={170} label="response" />
      </svg>
    ),
  },
  "ops-panels": {
    cap: "Fig. 10.1 · Four dashboards every prod LLM stack needs",
    render: () => (
      <svg viewBox="0 0 800 240" className="dsvg">
        {[
          { t: "Cost", s: "$ / call · $ / day · per user" },
          { t: "Latency", s: "p50 · p95 · timeouts" },
          { t: "Reliability", s: "errors · rate-limits" },
          { t: "Quality", s: "evals · drift alerts", hi: true },
        ].map((b, i) => (
          <DiagramBox key={i} x={20 + i*195} y={60} w={180} h={120} title={b.t} sub={b.s} hi={b.hi} />
        ))}
        <text x="400" y="220" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">all four feed off the same per-call log</text>
      </svg>
    ),
  },
  "content-pipeline": {
    cap: "Fig. 11.1 · Brand × Brief × Generation",
    render: () => (
      <svg viewBox="0 0 800 240" className="dsvg">
        <DiagramBox x={40}  y={40} w={200} h={60} title="Brand" sub="voice · palette · rules" />
        <DiagramBox x={40}  y={140} w={200} h={60} title="Brief" sub="campaign of the week" />
        <DiagramBox x={320} y={80} w={220} h={80} title="Generation" sub="copy · imagery · cuts · alt text" hi />
        <DiagramBox x={600} y={80} w={160} h={80} title="Channels" sub="web · social · ads · email" />
        <Arrow x1={240} y1={70}  x2={320} y2={100} />
        <Arrow x1={240} y1={170} x2={320} y2={140} />
        <Arrow x1={540} y1={120} x2={600} y2={120} />
      </svg>
    ),
  },
  "aeo-factors": {
    cap: "Fig. 12.1 · What AI engines weigh when picking sources",
    render: () => (
      <svg viewBox="0 0 800 220" className="dsvg">
        <DiagramBox x={20}  y={60} w={220} h={100} title="Clarity" sub="answers, not slogans" />
        <DiagramBox x={290} y={60} w={220} h={100} title="Authority" sub="3rd-party trust + structured data" hi />
        <DiagramBox x={560} y={60} w={220} h={100} title="Recency" sub="updated · timestamped" />
        <text x="400" y="200" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">three factors compounded — none replaces the others</text>
      </svg>
    ),
  },
};

function Diagram({ kind }) {
  const D = DIAGRAMS[kind];
  if (!D) return null;
  return (
    <figure className="diagram">
      <figcaption className="dcap">{D.cap}</figcaption>
      <div className="dwrap">{D.render()}</div>
    </figure>
  );
}

function GlossaryPopover({ term, anchor, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const onEsc = (e) => { if (e.key === "Escape") onClose(); };
    const t = setTimeout(()=>document.addEventListener("click", onDoc), 0);
    document.addEventListener("keydown", onEsc);
    return () => { clearTimeout(t); document.removeEventListener("click", onDoc); document.removeEventListener("keydown", onEsc); };
  }, [onClose]);
  if (!term || !anchor) return null;
  const def = GLOSSARY[term] || "Definition not found.";
  const r = anchor.getBoundingClientRect();
  const top = r.bottom + window.scrollY + 8;
  const left = Math.min(r.left + window.scrollX, window.innerWidth - 360);
  return (
    <div ref={ref} className="gloss-pop" style={{ top, left }}>
      <div className="gloss-marker">DEFINITION</div>
      <div className="gloss-term">{term.replace(/-/g, " ")}</div>
      <div className="gloss-def">{def}</div>
      <button className="gloss-close" onClick={onClose} aria-label="Close">×</button>
    </div>
  );
}

function Chrome({ route, onSearch, query }) {
  const tabs = [
    { id: "home", label: "Index",     hash: "#/" },
    { id: "path", label: "Path",      hash: "#/path" },
    { id: "map",  label: "Map",       hash: "#/map" },
    { id: "glossary", label: "Glossary", hash: "#/glossary" },
  ];
  return (
    <header className="chrome">
      <div className="chrome-inner">
        <a className="brand" href="#/" onClick={(e)=>{e.preventDefault();go("#/");}}>
          LearnAI <small>VOL. 01 · 2026</small>
        </a>
        <nav className="nav">
          {tabs.map(t => (
            <a key={t.id} href={t.hash} className={`navlink ${route.view === t.id ? "is-active" : ""}`}
               onClick={(e)=>{e.preventDefault();go(t.hash);}}>{t.label}</a>
          ))}
        </nav>
        <input className="search" placeholder="Search the 12 concepts…"
          value={query} onChange={(e)=>onSearch(e.target.value)} />
      </div>
    </header>
  );
}

function HomeView({ filter, onGloss }) {
  const filtered = useMemo(() => {
    if (!filter) return CONCEPTS;
    const q = filter.toLowerCase();
    return CONCEPTS.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.one.toLowerCase().includes(q) ||
      c.solves.toLowerCase().includes(q) ||
      (c.longName||"").toLowerCase().includes(q));
  }, [filter]);

  return (
    <section className="panel">
      <div className="cover">
        <div className="cover-meta">
          <span>VOL. 01 · LEARNAI</span>
          <span>Twelve Concepts · Field Guide</span>
          <span>Edited 2026</span>
        </div>
        <div className="cover-grid">
          <div>
            <div className="eyebrow mb-12">A field guide to</div>
            <h1 className="h-display">The 12 ideas<br/>shaping how we<br/><em>actually</em> use AI.</h1>
          </div>
          <div className="cover-blurb">
            <p className="lede">A plain-English index for total beginners. Each concept answers three questions: <em>what is it</em>, <em>what problem does it solve</em>, and <em>when should I reach for it</em>.</p>
            <p className="small mt-12">Read in any order. Underlined terms have <button className="ilink" onClick={(e)=>{e.preventDefault(); onGloss("hallucination", e.currentTarget);}}>definitions on hover</button>. Click any card for the full deep-dive.</p>
          </div>
        </div>
        <div className="nums">
          <div><b>12</b><span>Concepts</span></div>
          <div><b>~3 min</b><span>Per overview</span></div>
          <div><b>~15 min</b><span>Per deep-dive</span></div>
          <div><b>0</b><span>Code required</span></div>
        </div>
      </div>

      <div className="grid">
        {filtered.map(c => (
          <article key={c.id} className="card" onClick={()=>go(`#/c/${c.id}`)}>
            <div className="num">{c.id}</div>
            <div className="cat">{CLUSTERS[c.cluster].label}</div>
            <h3 className="card-title">{c.name}</h3>
            {c.longName && <div className="card-sub">{c.longName}</div>}
            <p className="card-one">{c.one}</p>
            <div className="card-solves">
              <b>Solves</b>
              {c.solves}
            </div>
            <div className="card-foot">
              <span>{c.readMin} min · {c.difficulty.toLowerCase()}</span>
              <span className="card-arrow">→</span>
            </div>
          </article>
        ))}
      </div>

      <div className="pagefoot">
        <span>The Index · 12 of {CONCEPTS.length}</span>
        <span>Click any card to read the deep-dive</span>
        <span><a href="#/path" onClick={(e)=>{e.preventDefault();go("#/path");}}>See the climb →</a></span>
      </div>
    </section>
  );
}

function ConceptView({ id, onGloss }) {
  const c = CONCEPTS.find(x => x.id === id);
  const idx = CONCEPTS.findIndex(x => x.id === id);
  const [quizPick, setQuizPick] = useState(null);

  if (!c) return <section className="panel"><p className="lede">Not found.</p></section>;

  const next = CONCEPTS[(idx + 1) % CONCEPTS.length];
  const prev = CONCEPTS[(idx - 1 + CONCEPTS.length) % CONCEPTS.length];
  const cluster = CLUSTERS[c.cluster];
  const buildsOnConcepts = (c.buildsOn || []).map(id => CONCEPTS.find(x => x.id === id)).filter(Boolean);
  const pairsWithConcepts = (c.pairsWith || []).map(id => CONCEPTS.find(x => x.id === id)).filter(Boolean);

  return (
    <section className="panel">
      <div className="crumb">
        <a href="#/" onClick={(e)=>{e.preventDefault();go("#/");}}>LearnAI</a>
        <span className="sep">/</span>
        <span>{cluster.label}</span>
        <span className="sep">/</span>
        <span className="cur">{c.id} · {c.name}</span>
      </div>

      <div className="concept-head">
        <div>
          <div className="eyebrow mb-12">Concept {c.id} · {cluster.label} cluster</div>
          <h1 className="h-display">
            <em>{c.name}</em>
            {c.longName && <span className="long"> — {c.longName.toLowerCase()}</span>}
            {!c.longName && <> — <span className="long">{c.one.toLowerCase().replace(/\.$/, "")}</span></>}
            .
          </h1>
        </div>
        <p className="lede concept-lede">{c.solves}</p>
      </div>

      <div className="tldr">
        <div className="tldr-marker">tl;dr · 30 sec</div>
        <div className="tldr-body">
          <h3>{c.tldr}</h3>
        </div>
        <div className="tldr-read">
          Read time<br/>
          <span className="tldr-time">{c.readMin} min</span><br/>
          <a href="#deep" className="ilink" onClick={(e)=>{ e.preventDefault(); document.getElementById("deep")?.scrollIntoView({behavior:"smooth"}); }}>Skip ahead ↓</a>
        </div>
      </div>

      <nav className="ctoc" id="deep">
        {c.sections.map((s, i) => (
          <a key={i} className="ctoc-item" href={`#sec-${i}`} onClick={(e)=>{ e.preventDefault(); document.getElementById(`sec-${c.id}-${i}`)?.scrollIntoView({behavior:"smooth", block:"start"}); }}>
            <div className="ctoc-n">{s.n}</div>
            <div className="ctoc-t">{s.title}</div>
          </a>
        ))}
      </nav>

      <div className="cbody">
        <article className="cmain">
          {c.sections.map((s, i) => (
            <section key={i} id={`sec-${c.id}-${i}`} className="csection">
              <h3 className="csection-h"><span className="csection-n">{s.n}</span>{s.title}</h3>
              {s.body && s.body.map((p, j) => (
                <p key={j} className="cpara">{renderRich(p, onGloss)}</p>
              ))}
              {s.diagram && <Diagram kind={s.diagram} />}
              {s.bodyAfter && s.bodyAfter.map((p, j) => (
                <p key={`after-${j}`} className="cpara">{renderRich(p, onGloss)}</p>
              ))}
              {s.callout && (
                <pre className="callout">
                  <div className="callout-label">{s.callout.label}</div>
                  {s.callout.lines.join("\n")}
                </pre>
              )}
              {s.quiz && (
                <div className="quiz">
                  <h5>Quick check</h5>
                  <p className="quiz-q">{s.quiz.q}</p>
                  <div className="quiz-opts">
                    {s.quiz.options.map(opt => {
                      const picked = quizPick === opt.id;
                      const cls = `quiz-opt ${picked ? (opt.correct ? "is-correct" : "is-wrong") : ""}`;
                      return (
                        <button key={opt.id} className={cls} onClick={()=>setQuizPick(opt.id)}>
                          <b>{opt.id}</b>
                          <span>{opt.t}</span>
                          {picked && <span className="quiz-feedback">{opt.correct ? "✓ " : "✕ "}{opt.why}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          ))}
        </article>

        <aside className="caside">
          <div className="acard">
            <h5>At a glance</h5>
            <ul>
              <li>Cluster <span>{cluster.label}</span></li>
              <li>Difficulty <span>{c.difficulty}</span></li>
              <li>Read time <span>{c.readMin} min</span></li>
            </ul>
          </div>

          {buildsOnConcepts.length > 0 && (
            <div className="acard">
              <h5>Builds on</h5>
              <ul>
                {buildsOnConcepts.map(b => (
                  <li key={b.id}>
                    <a href={`#/c/${b.id}`} onClick={(e)=>{e.preventDefault();go(`#/c/${b.id}`);}}>
                      {b.id} · {b.name}
                    </a>
                    <span>{b.readMin}m</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {pairsWithConcepts.length > 0 && (
            <div className="acard">
              <h5>Pairs well with</h5>
              <ul>
                {pairsWithConcepts.map(b => (
                  <li key={b.id}>
                    <a href={`#/c/${b.id}`} onClick={(e)=>{e.preventDefault();go(`#/c/${b.id}`);}}>
                      {b.id} · {b.name}
                    </a>
                    <span>{b.readMin}m</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="acard">
            <h5>Tools you'll meet</h5>
            <ul>
              {c.tools.map((t, i) => (
                <li key={i}>{t.name}<span>{t.what}</span></li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <div className="updown">
        <a className="upd-link" href={`#/c/${prev.id}`} onClick={(e)=>{e.preventDefault();go(`#/c/${prev.id}`);}}>
          <span className="upd-dir">← Previous</span>
          <span className="upd-name">{prev.id} · {prev.name}</span>
        </a>
        <a className="upd-link upd-next" href={`#/c/${next.id}`} onClick={(e)=>{e.preventDefault();go(`#/c/${next.id}`);}}>
          <span className="upd-dir">Next →</span>
          <span className="upd-name">{next.id} · {next.name}</span>
        </a>
      </div>
    </section>
  );
}

function PathView() {
  const order = ["01","02","03","04","09","08","05","06","07","10","11","12"];
  const labels = {
    "01":"Beginner","02":"Beginner","03":"Intermediate","04":"Intermediate",
    "09":"Intermediate","08":"Intermediate","05":"Advanced","06":"Advanced",
    "07":"Advanced","10":"Operations","11":"Distribution","12":"Distribution"
  };
  return (
    <section className="panel">
      <div className="cover-grid head">
        <div>
          <div className="eyebrow mb-12">A staircase, not a syllabus</div>
          <h1 className="h-display">Start at the bottom.<br/>Each rung builds on the last.</h1>
        </div>
        <p className="lede">Designed for total beginners. ~75 minutes end to end. You can skip rungs once you feel comfortable.</p>
      </div>

      <div className="ladder-wrap">
        <div className="ladder">
          <div className="axis"></div>
          {order.map((cid, i) => {
            const c = CONCEPTS.find(x => x.id === cid);
            const lvl = labels[cid];
            const foundation = i < 2;
            return (
              <div key={cid} className={`step ${foundation ? "is-foundation" : ""}`} onClick={()=>go(`#/c/${cid}`)}>
                <div className="lvl">Rung {i+1}<br/>{lvl}</div>
                <div className="dot"></div>
                <div className="step-cell">
                  <div>
                    <h4>{c.id} · {c.name}</h4>
                    <p>{c.one}</p>
                  </div>
                  <div className="step-meta">
                    <span className="badge">{c.readMin} min</span>
                    <span className="step-go">Read →</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function MapView() {
  // Symmetric 4-column × 3-row grid. Same row/column = same conceptual depth.
  const POS = {
    "01": [14, 18], "03": [38, 18], "05": [62, 18], "06": [86, 18],
    "02": [14, 50], "04": [38, 50], "08": [62, 50], "07": [86, 50],
    "11": [14, 82], "12": [38, 82], "09": [62, 82], "10": [86, 82],
  };
  // Edges follow buildsOn / pairsWith. Kept to grid-adjacent or one-step diagonal pairs for legibility.
  const EDGES = [
    ["01","02"], ["01","03"], ["03","04"], ["03","05"],
    ["05","06"], ["05","08"], ["06","07"], ["08","07"],
    ["08","09"], ["09","10"], ["07","10"], ["04","09"],
    ["02","11"], ["11","12"],
  ];
  // Translucent regions behind clusters. Each rect spans the cells of its members.
  const REGIONS = [
    { cluster: "foundation",   x: 4,  y: 6,  w: 20, h: 60, label: "Foundations" },
    { cluster: "knowledge",    x: 28, y: 6,  w: 20, h: 60, label: "Knowledge" },
    { cluster: "agents",       x: 52, y: 6,  w: 44, h: 60, label: "Agents" },
    { cluster: "distribution", x: 4,  y: 70, w: 44, h: 24, label: "Distribution" },
    { cluster: "tooling",      x: 52, y: 70, w: 20, h: 24, label: "Tooling" },
    { cluster: "operations",   x: 76, y: 70, w: 20, h: 24, label: "Operations" },
  ];

  return (
    <section className="panel">
      <div className="cover-grid head">
        <div>
          <div className="eyebrow mb-12">See how the pieces fit</div>
          <h1 className="h-display">A map of AI concepts,<br/>drawn by what they do.</h1>
        </div>
        <p className="lede">Six clusters, twelve concepts. Lines connect concepts that build on each other. Click any node for the deep-dive.</p>
      </div>

      <div className="map-frame">
        <div className="map-canvas" aria-label="Concept map">
          <svg className="map-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {REGIONS.map((r, i) => (
              <g key={i}>
                <rect x={r.x} y={r.y} width={r.w} height={r.h}
                  className={`region cl-${r.cluster}`} rx="0.6" />
              </g>
            ))}
          </svg>
          <svg className="edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {EDGES.map(([a,b], i) => {
              const [ax, ay] = POS[a]; const [bx, by] = POS[b];
              return <line key={i} x1={ax} y1={ay} x2={bx} y2={by}
                stroke="#1B1A17" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round"
                opacity="0.7" vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
          {REGIONS.map((r, i) => (
            <span key={`lbl-${i}`} className="region-label"
              style={{ left: `${r.x + r.w/2}%`, top: `${r.y + 2}%` }}>
              {r.label}
            </span>
          ))}
          {CONCEPTS.map(c => {
            const [x, y] = POS[c.id];
            return (
              <button key={c.id} className={`node cl-${c.cluster}`}
                style={{ left: `${x}%`, top: `${y}%` }}
                onClick={()=>go(`#/c/${c.id}`)}
                aria-label={`${c.name} — ${CLUSTERS[c.cluster].label}, concept ${c.id}`}>
                <span className="node-id">{c.id}</span>
                <b>{c.name}</b>
              </button>
            );
          })}
        </div>

        <aside className="map-side">
          <div className="eyebrow">Legend</div>
          <h4>Six clusters</h4>
          <div className="legend">
            {Object.entries(CLUSTERS).map(([k, v]) => (
              <div key={k} className="legend-item">
                <span className={`sw cl-${k}`}></span>
                <span><b>{v.label}</b> — {v.blurb}</span>
              </div>
            ))}
          </div>
          <div className="hint">
            <b className="hint-h">How to read this</b>
            Dashed lines mean &quot;this concept builds on or extends&quot; another. Tap any node to read its deep-dive.
          </div>
        </aside>
      </div>

      <div className="map-mobile" aria-label="Concept clusters">
        {Object.entries(CLUSTERS).map(([k, cluster]) => {
          const items = CONCEPTS.filter(c => c.cluster === k);
          return (
            <section key={k} className={`mc-section cl-${k}`}>
              <header className="mc-head">
                <h4>{cluster.label}</h4>
                <p>{cluster.blurb}</p>
              </header>
              <div className="mc-grid">
                {items.map(c => (
                  <button key={c.id} className="mc-card" onClick={()=>go(`#/c/${c.id}`)}>
                    <span className="mc-num">{c.id}</span>
                    <b>{c.name}</b>
                    <small>{c.one}</small>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function GlossaryView() {
  const terms = useMemo(() => Object.entries(GLOSSARY).sort(([a],[b]) => a.localeCompare(b)), []);
  return (
    <section className="panel">
      <div className="cover-grid head">
        <div>
          <div className="eyebrow mb-12">Plain-English definitions</div>
          <h1 className="h-display">The glossary.</h1>
        </div>
        <p className="lede">Every term used in the deep-dives, defined without jargon.</p>
      </div>

      <dl className="glossary">
        {terms.map(([k, v]) => (
          <div key={k} className="g-row">
            <dt>{k.replace(/-/g, " ")}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function LearnAI() {
  const [route, setRoute] = useState({ view: "home" });
  const [query, setQuery] = useState("");
  const [gloss, setGloss] = useState({ term: null, anchor: null });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setRoute(parseHash());
    const onHash = () => {
      setRoute(parseHash());
      window.scrollTo({top:0, behavior:"instant"});
      setGloss({ term: null, anchor: null });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const onGloss = useCallback((term, anchor) => {
    setGloss({ term, anchor });
  }, []);

  let body;
  if (!mounted) body = <HomeView filter="" onGloss={onGloss} />;
  else if (route.view === "concept") body = <ConceptView id={route.id} onGloss={onGloss} />;
  else if (route.view === "path") body = <PathView />;
  else if (route.view === "map") body = <MapView />;
  else if (route.view === "glossary") body = <GlossaryView />;
  else body = <HomeView filter={query} onGloss={onGloss} />;

  return (
    <>
      <Chrome route={route} query={query} onSearch={setQuery} />
      <main className="stage">{body}</main>
      {gloss.term && <GlossaryPopover term={gloss.term} anchor={gloss.anchor} onClose={()=>setGloss({term:null, anchor:null})} />}
      <footer className="pagefoot-site">
        <span>LearnAI · Vol. 01 · 2026</span>
        <span>Plain-English field guide · 12 concepts · 0 external links</span>
        <span><a href="#/glossary" onClick={(e)=>{e.preventDefault();go("#/glossary");}}>Glossary</a> · <a href="#/path" onClick={(e)=>{e.preventDefault();go("#/path");}}>Path</a> · <a href="#/map" onClick={(e)=>{e.preventDefault();go("#/map");}}>Map</a></span>
      </footer>
    </>
  );
}
