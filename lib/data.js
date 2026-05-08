export const GLOSSARY = {
  "hallucination": "When an AI confidently states something that isn't true. The output sounds plausible but the facts are made up.",
  "vector-database": "A database that stores text by meaning, not by keywords. Asking it for 'refund policy' will return passages about money-back guarantees even if those exact words don't appear.",
  "embedding": "A numeric fingerprint of a piece of text. Two texts that mean similar things end up with similar fingerprints, which is how meaning-based search works.",
  "fine-tuning": "Permanently adjusting a model's weights by training it on more examples. Slow, expensive, and changes the model itself — different from RAG.",
  "context-window": "The amount of text a model can see at once when answering. Anything beyond it is invisible to the model on that call.",
  "token": "A chunk of text the model actually reads — roughly ¾ of a word in English. Models charge per token and have token limits.",
  "system-prompt": "Hidden instructions sent before the user's message that set the model's role, tone, and rules.",
  "few-shot": "Showing the model 2–5 worked examples in the prompt so it can copy the pattern. Cheaper than fine-tuning, often as effective.",
  "chain-of-thought": "Asking the model to write out its reasoning step by step before giving a final answer. Reduces silly mistakes on logic problems.",
  "tool-call": "A structured response in which the model asks the surrounding program to run a function — fetch a URL, send an email, query a DB — and waits for the result.",
  "agent-loop": "Plan → act → observe → repeat. The cycle an agent runs through until the task is done or a stop condition is hit.",
  "latency": "How long the model takes to respond. Real-time chat needs <2 sec; a nightly batch job can wait minutes.",
  "rate-limit": "A cap from the model provider on how many requests or tokens you can send per minute. Hit it and your app starts erroring.",
  "evals": "Automated tests for AI output quality. Like unit tests, but graded by another model or by humans.",
  "drift": "When a model's behavior changes over time — usually because the provider updated it under the hood. What worked Tuesday may not work Friday.",
  "schema": "A formal description of the shape of data — what fields exist, what types they have. Models can be told to output JSON matching a schema.",
  "webhook": "An automatic HTTP call that fires when something happens in another system. The hook that says 'a new ticket arrived, go run the workflow.'",
  "api-key": "A secret string that identifies your account when calling a model or service. Treat like a password.",
  "prompt-injection": "An attack where untrusted text (a webpage, an email, a doc) contains hidden instructions that hijack the model. The defining security issue of LLM apps.",
  "structured-output": "Asking the model to return JSON or a fixed format instead of free prose, so the surrounding program can actually use the result.",
  "modality": "A type of input or output: text, image, audio, video. 'Multimodal' means more than one.",
  "knowledge-cutoff": "The date the model's training data ends. Anything that happened after is news to the model.",
  "ranking": "How AI search engines decide which sources to cite first when answering a question.",
};

export const CONCEPTS = [
  // ─────────────────────────────────────────── 01 Prompt Engineering ───────
  {
    id: "01",
    slug: "prompt-engineering",
    name: "Prompt Engineering",
    cluster: "foundation",
    one: "The art of writing instructions an AI can actually follow.",
    solves: "Vague answers, off-tone outputs, results you can't reproduce.",
    tldr: "How you ask the model decides what you get. A well-structured prompt — role, task, constraints, examples, output format — changes a fuzzy assistant into a reliable one. It's the lowest-effort, highest-leverage AI skill.",
    readMin: 5,
    difficulty: "Beginner",
    buildsOn: [],
    pairsWith: ["02"],
    tools: [
      { name: "ChatGPT", what: "general chat" },
      { name: "Claude", what: "long context, careful tone" },
      { name: "Gemini", what: "google-integrated tasks" },
      { name: "Perplexity", what: "research with citations" },
      { name: "PromptPerfect", what: "rewrites & test prompts" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "Two people give the same model the same task and get wildly different results. The difference is not the model — it's the prompt.",
          "A vague prompt forces the model to guess your audience, length, tone, format, and standards. It usually guesses wrong. Then you re-ask, re-ask, re-ask, and still don't get the same quality twice.",
          "Prompt engineering replaces guessing with instructions. It's not a hack; it's just clear writing for a reader that takes everything literally.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "A reliable prompt has five ingredients. They don't all have to appear in every prompt, but the more you include, the more consistent your output gets.",
        ],
        diagram: "prompt-anatomy",
        bodyAfter: [
          "Three techniques layer on top: <gloss term=\"few-shot\">few-shot examples</gloss> (show 2–5 done examples so the model copies the pattern), <gloss term=\"chain-of-thought\">chain-of-thought</gloss> (\"think step by step before answering\"), and <gloss term=\"structured-output\">structured output</gloss> (demand JSON in a fixed shape so the result is usable by other software).",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A marketing lead is generating LinkedIn posts. First prompt: \"Write a LinkedIn post about our new product.\" Output is generic, the wrong length, signs off with emoji the brand doesn't use.",
          "Rewritten prompt:",
        ],
        callout: {
          kind: "code",
          label: "Rewritten prompt",
          lines: [
            "ROLE: You are a B2B copywriter for a payroll-software brand.",
            "TASK: Draft one LinkedIn post announcing 'Instant Pay'.",
            "AUDIENCE: HR managers at 50–500-person companies.",
            "TONE: Plain, direct, no emoji, no hashtags, no hype words.",
            "CONSTRAINTS: 90–110 words. Lead with the buyer's problem. End with one specific call to action.",
            "EXAMPLES (style to match):",
            "  → \"<two short pasted past posts>\"",
            "OUTPUT: Just the post. No preamble.",
          ],
        },
        bodyAfter: [
          "Same model, same product. The output is now usable in one shot, on-brand, repeatable.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to lean on it",
        body: [
          "Prompt engineering can't add knowledge the model doesn't have. If you need it to answer about your private docs, you need <a data-route=\"#/c/03\">RAG</a>, not a longer prompt.",
          "It also can't make a model reliably do something it wasn't trained for — playing chess at master level, predicting next quarter's revenue. Better prompts widen the lane; they don't change the road.",
          "And it doesn't replace evaluation. If your output matters, you still need to test it on a sample of real inputs. Good prompts make the average case good; testing catches the bad one.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "You're getting inconsistent tone in customer-support replies generated by an LLM. What's the highest-leverage first move?",
          options: [
            { id: "A", t: "Switch to a more expensive model.", correct: false, why: "More compute won't fix an unspecified tone — the model is guessing because you didn't tell it." },
            { id: "B", t: "Add a system prompt with role, tone rules, and 3 example replies.", correct: true, why: "Role + constraints + few-shot examples is the textbook fix for inconsistent style." },
            { id: "C", t: "Fine-tune the model on your past tickets.", correct: false, why: "Maybe later. Fine-tuning is weeks of work and money; try the prompt first." },
            { id: "D", t: "Ask users to rephrase their questions more clearly.", correct: false, why: "You can't fix your output by changing your users." },
          ],
        },
      },
    ],
  },

  // ─────────────────────────────────────────────── 02 Multimodal AI ────────
  {
    id: "02",
    slug: "multimodal-ai",
    name: "Multimodal AI",
    cluster: "foundation",
    one: "Models that read text, see images, hear audio, and watch video.",
    solves: "Workflows where one input type isn't enough — a screenshot + a spec, a video + a transcript, a chart + a question.",
    tldr: "The same prompting skills, now applied to more than text. A multimodal model can take a photo of a receipt and return structured data, watch a meeting recording and write minutes, or answer questions about a product diagram.",
    readMin: 4,
    difficulty: "Beginner",
    buildsOn: ["01"],
    pairsWith: ["11"],
    tools: [
      { name: "Claude (Sonnet)", what: "text + images" },
      { name: "GPT (Vision)", what: "text + images + audio" },
      { name: "Gemini 1.5 Pro", what: "text + images + video" },
      { name: "Stable Audio", what: "text → music/sfx" },
      { name: "Pika", what: "text → video clips" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "Real work doesn't arrive as plain text. A product manager's docs include screenshots. A support ticket includes a photo of the broken thing. A sales call is an hour of audio. If your AI only reads text, you're either retyping everything or giving up on the parts that aren't.",
          "Multimodal models read images, hear audio, and watch video natively. You hand them the artifact in its original form and ask a question about it.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "A multimodal model is one model that has been trained to understand more than one <gloss term=\"modality\">modality</gloss>. Internally it converts each input type into the same kind of numeric representation, so a sentence and a picture can be reasoned about together.",
          "From your side, the API just accepts attachments alongside the text prompt:",
        ],
        diagram: "multimodal-inputs",
        bodyAfter: [
          "Some models are also multimodal on output — they generate images, audio, or video, not just describe them.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "An expense-management startup processes 8,000 receipts a month. Pre-multimodal, they paid a vendor to OCR receipts to text, then ran rules on the text. Lots of janitorial work and edge cases.",
          "With a multimodal model, the workflow collapses: the photo goes straight to the model, with a prompt that says \"Return JSON with merchant, date, total, currency, and category.\" One step. Higher accuracy on crumpled receipts than the pipeline it replaced.",
          "Same idea: a CMS runs every image upload through a vision call to auto-write alt text. A QA tool watches a 90-second screen recording of a user clicking around and writes a bug report.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to use it",
        body: [
          "Multimodal calls cost more than text-only calls and are slower. If the input genuinely is just text — emails, transcripts, code — don't pay the multimodal premium.",
          "Also: long video is still expensive and clunky. For hour-long footage, transcribe first and reason on the transcript.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "Which task is the best fit for a multimodal model?",
          options: [
            { id: "A", t: "Summarizing a 12-page text contract.", correct: false, why: "That's plain text. A regular LLM is cheaper and just as good." },
            { id: "B", t: "Looking at a chart in a PDF and answering questions about the trend.", correct: true, why: "The information lives in the picture, not the text. That's exactly what multimodal solves." },
            { id: "C", t: "Generating product descriptions from a list of SKUs.", correct: false, why: "SKUs are text in, text out." },
            { id: "D", t: "Translating a paragraph into French.", correct: false, why: "Pure text task." },
          ],
        },
      },
    ],
  },

  // ───────────────────────────────────────────────────────── 03 RAG ────────
  {
    id: "03",
    slug: "rag",
    name: "RAG",
    cluster: "knowledge",
    one: "Letting the model look things up before it answers.",
    solves: "Stale knowledge, made-up answers, and \"the AI doesn't know about my company.\"",
    tldr: "Retrieval-Augmented Generation. Before the model writes its answer, the system fetches relevant snippets from your docs and pastes them into the prompt. Open-book test, not a closed-book one.",
    readMin: 7,
    difficulty: "Intermediate",
    buildsOn: ["01"],
    pairsWith: ["04"],
    tools: [
      { name: "Pinecone", what: "managed vector DB" },
      { name: "Weaviate", what: "open-source vector DB" },
      { name: "LlamaIndex", what: "RAG framework" },
      { name: "Elasticsearch", what: "keyword + vector hybrid" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "A pretrained model only knows what was on the public internet up to its <gloss term=\"knowledge-cutoff\">knowledge cutoff</gloss>. It does not know your Notion, your Salesforce, your last quarter's roadmap, or what happened yesterday.",
          "Ask anyway and you get one of two failures: a polite refusal, or — worse — a confident <gloss term=\"hallucination\">hallucination</gloss>. Neither is acceptable for support, internal Q&A, or anything where being wrong has consequences.",
          "RAG is the simplest fix. Before the model answers, the system fetches relevant snippets from a place that <em>does</em> know — your knowledge base, a search index, a database — and pastes them into the prompt. The model then writes its answer using those snippets as evidence.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: ["Three steps, every time:"],
        diagram: "rag-loop",
        bodyAfter: [
          "Step 2 usually uses a <gloss term=\"vector-database\">vector database</gloss>. Each document is converted to an <gloss term=\"embedding\">embedding</gloss> when ingested. At query time, the user's question is embedded too, and the database returns the docs whose embeddings are closest in meaning.",
          "Step 3 is just a normal LLM call with the retrieved snippets glued into the prompt: \"Answer using ONLY the following sources. Cite them by number.\"",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A B2B SaaS support team has 4,000 help-center articles. Their old chatbot used keyword search and answered ~30% of tickets correctly.",
          "With RAG: every incoming ticket triggers a vector search across the 4,000 articles. The top 5 are pasted into the prompt; the model writes a draft response that quotes the relevant article. A human reviewer approves or edits. Resolution rate climbed to ~78%, average handle time roughly halved.",
          "None of this required retraining a model. The articles can be edited in the help center and the bot picks up the change on next ingest.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to use it",
        body: [
          "Skip RAG when:",
          "<b>The answer doesn't live in any document.</b> If the task is reasoning rather than recall, retrieving more text won't help.",
          "<b>Your data fits in a prompt.</b> Under ~50 pages, just paste it in. Don't build a vector database to do less work.",
          "<b>You need consistent voice or style.</b> That's a <gloss term=\"fine-tuning\">fine-tuning</gloss> job, not a retrieval job. They solve different problems.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "Your team wants the AI to answer support questions using your latest help docs. The docs change weekly. Best fit?",
          options: [
            { id: "A", t: "Fine-tune a model on the docs once a week.", correct: false, why: "Fine-tuning is slow, expensive, and doesn't update cleanly. Wrong tool." },
            { id: "B", t: "Set up RAG against the docs.", correct: true, why: "Retrieval picks up new docs the moment they're ingested — perfect for content that changes weekly." },
            { id: "C", t: "Paste every doc into every prompt.", correct: false, why: "Burns tokens and the docs won't even fit." },
            { id: "D", t: "Use a bigger model.", correct: false, why: "A bigger model still doesn't know your docs." },
          ],
        },
      },
    ],
  },

  // ──────────────────────────────────────────────────────── 04 MCP ────────
  {
    id: "04",
    slug: "mcp",
    name: "MCP",
    longName: "Model Context Protocol",
    cluster: "knowledge",
    one: "A shared 'memory port' so apps can hand context between models.",
    solves: "Re-explaining yourself every time you switch tools — and the M×N integration mess that comes with it.",
    tldr: "MCP is a standard plug. One side is your app or your data; the other side is any AI model that speaks the protocol. Build the integration once, every model gets it.",
    readMin: 6,
    difficulty: "Intermediate",
    buildsOn: ["03"],
    pairsWith: ["09"],
    tools: [
      { name: "MCP servers", what: "expose a tool/data source" },
      { name: "Anthropic Claude", what: "MCP-native client" },
      { name: "OpenAI", what: "tool-use bridge" },
      { name: "LangChain", what: "wraps MCP servers" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "If you have M apps that need to talk to N models, the naive cost is M × N integrations. Every time a new model ships, every app has to re-integrate. Every time a new app shows up, every model team has to add a connector. Nobody wins.",
          "It's the same shape as USB before USB. Everyone had a different cable.",
          "MCP — Model Context Protocol — defines one cable. An app that speaks MCP can plug into any MCP-aware model. A model that speaks MCP gets every MCP-aware app for free. M + N, not M × N.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "MCP has two sides: a <em>server</em> that exposes some tool, file system, or data source, and a <em>client</em> (the model's app) that consumes it. They speak a small, fixed message format.",
        ],
        diagram: "mcp-shape",
        bodyAfter: [
          "When a user asks the model a question, the model can list available MCP servers, ask one for context (\"what's the current pricing in Stripe?\"), and weave the result into its answer. The user never sees the wiring.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A product team uses three AI clients: an IDE, a chat app, and an internal analytics tool. They want all three to be able to read from their Postgres warehouse.",
          "Pre-MCP: each tool needs its own custom Postgres integration. Three integrations to write, three to maintain.",
          "With MCP: they write one MCP server that wraps Postgres. All three clients pick it up. When they later add a fourth client, that one gets it for free; when they add a Notion server, all four clients get Notion for free.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to lean on it",
        body: [
          "MCP is overkill when only one app needs to talk to one data source. Just call the API directly. Standards earn their keep when there's a many-to-many problem to flatten.",
          "It's also early. Adoption is growing but not universal — a lot of older clients still don't speak MCP. Plan for a mixed world.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "When does MCP earn its complexity?",
          options: [
            { id: "A", t: "One app calls one model.", correct: false, why: "No integration explosion to flatten — direct API call is fine." },
            { id: "B", t: "Many apps need to share many tools and data sources with many models.", correct: true, why: "That's the M×N problem MCP exists to solve." },
            { id: "C", t: "You want the model to be smarter at math.", correct: false, why: "MCP is a transport, not a brain upgrade." },
            { id: "D", t: "You need to fine-tune a model on your data.", correct: false, why: "Different concept — MCP doesn't change the model itself." },
          ],
        },
      },
    ],
  },

  // ──────────────────────────────────────────────────────── 05 Agents ────────
  {
    id: "05",
    slug: "ai-agents",
    name: "AI Agents",
    cluster: "agents",
    one: "Systems that plan, act, and finish a task end-to-end.",
    solves: "Multi-step jobs you'd otherwise babysit click by click.",
    tldr: "An agent is a loop wrapped around a model: it plans, takes an action, observes what happened, and decides the next move — until the task is done. The model is the brain; the loop is the body.",
    readMin: 8,
    difficulty: "Advanced",
    buildsOn: ["01", "03", "08"],
    pairsWith: ["06", "07"],
    tools: [
      { name: "CrewAI", what: "role-based agents" },
      { name: "LangChain", what: "agent toolkits" },
      { name: "OpenAI Agents", what: "first-party agents" },
      { name: "AutoGen", what: "Microsoft framework" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "A normal LLM call is one step: question in, answer out. Real work isn't one step. \"Research this competitor\" is read a homepage, follow some links, summarize, cross-check, write up. \"Schedule the meeting\" is check three calendars, propose times, send the invite.",
          "Without agents, a human is the loop. They paste, run, re-prompt, paste again. With agents, the loop is automated.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "Every agent is the same four-step <gloss term=\"agent-loop\">cycle</gloss>:",
        ],
        diagram: "agent-loop",
        bodyAfter: [
          "What makes the loop possible is <gloss term=\"tool-call\">tool calls</gloss>: structured outputs in which the model says \"please call <code>search_web('competitor X')</code>\" and waits for the result. The runtime executes the tool, hands the result back, and the model picks up where it left off.",
          "Good agents have a small, well-named toolset and a stop condition. Bad agents have a hundred tools and run forever burning tokens.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A consulting firm has analysts who spend two hours a day on \"prep packets\" — research dossiers on companies before a meeting. The work is repetitive: find the company site, find recent press, find the leadership team, write a summary.",
          "An agent gets four tools: <code>search_web</code>, <code>fetch_url</code>, <code>save_note</code>, <code>finalize_packet</code>. Given a company name, it loops: search, read, take notes, decide whether it has enough, finally writes the dossier. Two hours becomes ten minutes; the analyst spends the saved time on synthesis instead.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to use one",
        body: [
          "Agents are exciting and overused. If a single LLM call would do, don't build a loop — you'll just spend more money and add ways to fail.",
          "They struggle when the environment is brittle (a flaky API, a webpage that changes layout) or when one wrong action is expensive (sending an email, charging a card). For high-stakes steps, keep a human in the approval loop.",
          "They also amplify <gloss term=\"prompt-injection\">prompt-injection</gloss> risk: a malicious webpage the agent reads can hijack its instructions.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "Which task is best automated as an agent (vs. a single LLM call)?",
          options: [
            { id: "A", t: "Translate this paragraph into Spanish.", correct: false, why: "One step, no decisions to make. Don't reach for a loop." },
            { id: "B", t: "Find three competitors, read their pricing pages, and produce a comparison table.", correct: true, why: "Multiple steps, dynamic decisions, multiple tools — that's an agent's home turf." },
            { id: "C", t: "Summarize this email.", correct: false, why: "Single call." },
            { id: "D", t: "Generate alt text for an image.", correct: false, why: "Single multimodal call." },
          ],
        },
      },
    ],
  },

  // ───────────────────────────────────────── 06 Agent Comm Protocol ────────
  {
    id: "06",
    slug: "agent-comm-protocol",
    name: "Agent Communication Protocol",
    shortName: "ACP",
    cluster: "agents",
    one: "A shared language so multiple agents can collaborate.",
    solves: "Coordination chaos when several specialist agents need to share work without stepping on each other.",
    tldr: "When one agent isn't enough, you have a team. ACPs define how agents announce intentions, hand off tasks, and resolve disagreements — so the team doesn't deadlock or duplicate work.",
    readMin: 6,
    difficulty: "Advanced",
    buildsOn: ["05"],
    pairsWith: ["07"],
    tools: [
      { name: "LangChain", what: "multi-agent graphs" },
      { name: "AutoGen", what: "conversational agents" },
      { name: "CrewAI", what: "role + task model" },
      { name: "ChatDev", what: "agent dev teams" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "One agent can do a lot. But complex work has specialists: a researcher, a writer, an editor, a fact-checker. Each one wants its own toolset and prompt.",
          "Wire them together naively and you get chaos: agents talk over each other, two of them write the same section, none of them know when the work is \"done.\" That's not an AI problem; it's a coordination problem. ACPs are the answer.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "An agent communication protocol pins down a few things every multi-agent system needs:",
          "<b>Roles.</b> Who is the manager, who are the workers, who has veto.",
          "<b>Message format.</b> What a request, a result, and a refusal look like.",
          "<b>Hand-off rules.</b> When agent A finishes, what gets passed to B, and how B knows it's their turn.",
          "<b>Termination.</b> What counts as 'done', and what to do if agents disagree.",
        ],
        diagram: "acp-team",
        bodyAfter: [
          "Most current frameworks express this as a graph: nodes are agents, edges are allowed messages. Run the graph, and the work flows.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A content team automates blog drafting with three agents: <em>Researcher</em> (gathers sources), <em>Writer</em> (drafts), <em>Editor</em> (revises and fact-checks). Without a protocol, the writer starts before research is done, the editor edits a half-finished draft, and nobody catches that two agents duplicated effort.",
          "With ACP: research must complete and pass a structured \"sources packet\" before the writer is allowed to start. The writer's output is sent to the editor with a checklist. The editor either approves (work ends) or returns it with notes (writer re-runs). Predictable, debuggable, repeatable.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to use it",
        body: [
          "If one agent already does the job, don't add more. Multi-agent systems multiply cost and add failure modes — they're justified when the work genuinely splits along skill lines.",
          "They're also early-stage. Frameworks are evolving fast and protocols aren't fully standardized. Expect rework if you bet on a specific framework today.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "What's the main job of an agent communication protocol?",
          options: [
            { id: "A", t: "Make individual agents smarter.", correct: false, why: "It doesn't change the model — it organizes the team." },
            { id: "B", t: "Define how multiple agents coordinate, hand off, and finish.", correct: true, why: "Roles, messages, hand-offs, termination — that's the protocol." },
            { id: "C", t: "Compress prompts to save tokens.", correct: false, why: "Unrelated." },
            { id: "D", t: "Replace humans entirely.", correct: false, why: "Keep humans in the loop for high-stakes steps." },
          ],
        },
      },
    ],
  },

  // ─────────────────────────────────────── 07 Autonomous Workflows ────────
  {
    id: "07",
    slug: "autonomous-workflows",
    name: "Autonomous Workflows",
    cluster: "agents",
    one: "Pipelines that just keep running — no human in the loop.",
    solves: "Operational drudgery that still has to happen at 3am on a Sunday.",
    tldr: "Stitch agents into a pipeline, give it a trigger, and walk away. The system runs on its own — processing tickets, refreshing reports, posting content — until you tell it to stop.",
    readMin: 7,
    difficulty: "Advanced",
    buildsOn: ["05", "06", "08"],
    pairsWith: ["10"],
    tools: [
      { name: "CrewAI", what: "production agent crews" },
      { name: "LangGraph", what: "stateful workflow graphs" },
      { name: "AutoGPT", what: "open-source autonomy" },
      { name: "Taskade AI", what: "workflow automation" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "Plenty of work is structured but never-ending: triage incoming leads, refresh dashboards, draft tomorrow's social posts, summarize last night's logs. A human can do any of it; nobody wants to do it forever.",
          "An autonomous workflow takes the structure, replaces the human at each step with the right AI capability, and runs on a schedule or a trigger.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "Three ingredients: a <em>trigger</em>, a <em>pipeline</em>, and <em>guardrails</em>.",
        ],
        diagram: "workflow-pipeline",
        bodyAfter: [
          "The trigger is what starts the run — a <gloss term=\"webhook\">webhook</gloss>, a cron schedule, a file landing in a folder. The pipeline is the agents (or tool-stacked steps) doing the work. The guardrails are limits: max cost per run, mandatory human-in-the-loop on certain branches, automatic stop on errors.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A small media company publishes a daily newsletter. Old workflow: editor wakes up, scans 8 sources, picks 5 stories, writes blurbs, schedules. Two hours.",
          "Autonomous workflow: 6am cron fires. A research agent pulls overnight items from those 8 sources. A scoring step ranks them. A writer drafts blurbs. The result lands in a draft state in the editor's inbox at 7am with a one-click approve. Editor's two hours becomes fifteen minutes of taste — adjust, approve, send.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to use it",
        body: [
          "Don't autonomize anything where one wrong action is expensive and uncatchable — sending money, deleting accounts, posting publicly without review. Keep a human approval step on those.",
          "Also: if the work happens twice a year, the engineering cost will never pay back. Autonomy makes sense for repetitive, daily-or-faster work.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "Which is the best candidate for an autonomous workflow?",
          options: [
            { id: "A", t: "Annual budget planning.", correct: false, why: "Too rare and too high-stakes — engineering cost won't pay back." },
            { id: "B", t: "Drafting daily social posts from a content calendar.", correct: true, why: "Structured, repetitive, daily — and a human can still approve before publish." },
            { id: "C", t: "Choosing the company's next CEO.", correct: false, why: "Please don't." },
            { id: "D", t: "Resolving a one-off legal dispute.", correct: false, why: "Bespoke and high-stakes." },
          ],
        },
      },
    ],
  },

  // ─────────────────────────────────────── 08 AI Tool Stacking ────────
  {
    id: "08",
    slug: "tool-stacking",
    name: "AI Tool Stacking",
    cluster: "tooling",
    one: "Wiring several AI tools into one connected workflow.",
    solves: "\"It works in ChatGPT but not in our actual app\" — the integration gap between a clever prompt and a real pipeline.",
    tldr: "One model rarely does the whole job. Tool stacking is connecting two or more — a transcriber + a summarizer + a poster, say — so the output of each becomes the input of the next.",
    readMin: 6,
    difficulty: "Intermediate",
    buildsOn: ["01"],
    pairsWith: ["09"],
    tools: [
      { name: "Notion AI", what: "doc-side automations" },
      { name: "ClickUp AI", what: "task-side automations" },
      { name: "Make", what: "no-code stacking" },
      { name: "Airtable AI", what: "data-side automations" },
      { name: "Zapier AI", what: "trigger-based stacking" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "A single LLM call answers a question. A single transcription call returns text. Useful, but isolated. Real workflows have many steps — and copy-paste between them is the gap where productivity dies.",
          "Tool stacking removes the human courier. Output of step 1 flows directly into step 2, into step 3.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "A stack is a directed chain (or a small graph) where each node is an AI tool or a regular tool, and each edge is a passed value. Most teams use a no-code platform — Make, Zapier — so non-engineers can build and edit the pipe.",
        ],
        diagram: "tool-stack",
        bodyAfter: [
          "Two design choices matter most: keep each step's output structured (so the next step can read it without prose-parsing), and put a fallback on every step so a single failure doesn't take down the chain.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A sales team wants automated meeting summaries posted to Slack with action items.",
          "Stack: Zoom recording → Whisper transcribes → Claude summarizes (with a prompt that demands JSON of summary + action items + decisions) → Make routes the summary to Slack and pushes the action items into Asana. Five tools, one chain. The salesperson does nothing except attend the meeting.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to use it",
        body: [
          "If one tool can do the whole job, don't stack. Each added node is a new place where things break, throttle, or change pricing.",
          "Also, no-code stacks get fragile past ~10 steps. Past that, you probably want a real codebase or an agent loop.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "Why would you stack tools instead of doing it all in one big prompt?",
          options: [
            { id: "A", t: "Because each tool has the right shape for its step (transcribe vs. summarize vs. post) and the data flows automatically.", correct: true, why: "Right shape per step + automatic flow is the whole point." },
            { id: "B", t: "To use more tokens.", correct: false, why: "That's a cost, not a benefit." },
            { id: "C", t: "Because LLMs can't write text.", correct: false, why: "They can." },
            { id: "D", t: "To slow the workflow down.", correct: false, why: "Hopefully not." },
          ],
        },
      },
    ],
  },

  // ─────────────────────────────────────── 09 Integrations & APIs ────────
  {
    id: "09",
    slug: "integrations",
    name: "AI Integrations & APIs",
    cluster: "tooling",
    one: "Plugging models into the apps you already use.",
    solves: "Copy-paste fatigue. Lets AI live where the work happens, not in a separate tab.",
    tldr: "Every model worth using exposes an API. Calling it from your CRM, your CMS, your ticketing system makes AI a feature of those apps instead of a destination.",
    readMin: 7,
    difficulty: "Intermediate",
    buildsOn: ["01", "04"],
    pairsWith: ["08", "10"],
    tools: [
      { name: "OpenAI API", what: "GPT family" },
      { name: "Anthropic API", what: "Claude family" },
      { name: "Hugging Face", what: "open models" },
      { name: "LangSmith", what: "trace + debug" },
      { name: "Supabase", what: "vector + auth backend" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "If your team has to leave the CRM, paste a customer's history into ChatGPT, copy the answer back, and tag it — they probably won't. The friction beats the upside.",
          "An integration moves the AI to where they already are. \"Summarize this ticket\" is a button inside the ticket. \"Draft a reply\" lives in the reply box.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "An integration is a small piece of code that takes context out of the host app, sends it to a model API with a careful prompt, and writes the result back into the host app's UI or data.",
        ],
        diagram: "integration-shape",
        bodyAfter: [
          "The model side is well-trodden: <gloss term=\"api-key\">API keys</gloss>, request/response, <gloss term=\"rate-limit\">rate limits</gloss>. The interesting design work is on the host side — what context to send, what UI to expose, how to handle latency, how to deal with errors gracefully.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A B2B CRM ships an integration: in any account view, a sidebar called \"Brief me\" calls the model with the account's notes, recent emails, and last 6 deals. Returns a 5-bullet briefing in 3 seconds.",
          "Same pattern: an email client adds a \"reply with three options\" command. A ticketing tool adds an \"is this a duplicate?\" check. None of them are new products; they're the existing app, plus a model call in the right place.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to use it",
        body: [
          "If a workflow is genuinely a separate destination — \"give me a 2-hour deep research session\" — don't cram it into a sidebar. Some AI work needs its own room.",
          "Also watch for the obvious: rate limits, leaking customer data into prompts that get logged, and <gloss term=\"latency\">latency</gloss> ruining the host app's responsiveness.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "What's the main reason to integrate AI into an existing app instead of pointing users at a separate AI tool?",
          options: [
            { id: "A", t: "It looks cool.", correct: false, why: "Hopefully there's a better reason." },
            { id: "B", t: "Users don't context-switch and the model gets the right context automatically.", correct: true, why: "Removing friction and supplying real context are exactly the wins." },
            { id: "C", t: "It makes the model smarter.", correct: false, why: "Same model, different doorway." },
            { id: "D", t: "It avoids needing prompts.", correct: false, why: "You still need a prompt — it just lives in code." },
          ],
        },
      },
    ],
  },

  // ─────────────────────────────────────── 10 LLM Management ────────
  {
    id: "10",
    slug: "llm-management",
    name: "LLM Management",
    cluster: "operations",
    one: "Watching cost, speed, and reliability across your model stack.",
    solves: "\"Why is the bill suddenly $4k?\" and \"why did quality drop on Tuesday?\"",
    tldr: "Once any AI workflow touches production, you need observability for it. LLM management is the dashboard layer: cost per call, latency, error rate, quality scores, model drift, A/B tests across providers.",
    readMin: 6,
    difficulty: "Operations",
    buildsOn: ["09"],
    pairsWith: ["07"],
    tools: [
      { name: "Weights & Biases", what: "experiment + model tracking" },
      { name: "Arize AI", what: "production monitoring" },
      { name: "Helicone", what: "API gateway + analytics" },
      { name: "TruLens", what: "eval framework" },
      { name: "PromptLayer", what: "prompt versioning" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "A model in a demo behaves predictably. A model in production behaves like a teenager: cheap most of the day, surprisingly expensive on Tuesdays, mood subtly different after every provider update.",
          "Without management you find out about problems from your customers or your finance team. With management you find out from a dashboard, before either notices.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "Every model call is logged with metadata: prompt, response, <gloss term=\"latency\">latency</gloss>, token counts, cost, user, version. From that, four panels of dashboard usually do the job:",
        ],
        diagram: "ops-panels",
        bodyAfter: [
          "On top of metrics sit <gloss term=\"evals\">evals</gloss> — automatic scoring of a sample of outputs — and <gloss term=\"drift\">drift</gloss> alerts that fire when scores fall off a cliff after a model update.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A startup's support bot suddenly costs 3× more on a Wednesday. Without observability, they'd notice next month. With a dashboard, they see at noon that one customer is sending the same 800-token prompt 40,000 times — a script in a loop. They throttle that customer; cost drops back inside an hour.",
          "Same setup catches a quality dip a week later: an automatic eval shows the bot is now refusing reasonable questions 20% of the time, which corresponds with a provider model update overnight. They roll back to a pinned previous version while they investigate.",
        ],
      },
      {
        n: "§ 4", title: "When you can defer it",
        body: [
          "Skip the heavy management layer while you're prototyping or running a single internal tool with two users. The smallest useful version is just logging every call and looking at the log when something feels off.",
          "Add real dashboards once spend or user count gets uncomfortable to eyeball.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "What's the cheapest first step toward LLM observability?",
          options: [
            { id: "A", t: "Buy a six-figure monitoring suite.", correct: false, why: "Premature." },
            { id: "B", t: "Log every call (prompt, response, tokens, latency, cost) and look at the log.", correct: true, why: "Logs are the seed of every dashboard. Start there." },
            { id: "C", t: "Trust the model provider's status page.", correct: false, why: "It tells you about outages, not your costs or your quality." },
            { id: "D", t: "Hope.", correct: false, why: "Bad strategy." },
          ],
        },
      },
    ],
  },

  // ─────────────────────────────────────── 11 Content Generation ────────
  {
    id: "11",
    slug: "content-generation",
    name: "AI Content Generation",
    cluster: "distribution",
    one: "Producing copy, images, video at the scale a brand actually needs.",
    solves: "The bottleneck between a strategy and the assets to ship it.",
    tldr: "Content generation is using AI models to produce the marketing, design, and editorial assets your business needs — repeatedly, on-brand, at a fraction of the previous cost. The skill isn't \"asking for an article\"; it's a production system.",
    readMin: 5,
    difficulty: "Applied",
    buildsOn: ["01", "02"],
    pairsWith: ["12"],
    tools: [
      { name: "Claude / GPT", what: "long-form copy" },
      { name: "Midjourney", what: "brand imagery" },
      { name: "Runway", what: "video clips" },
      { name: "ElevenLabs", what: "voiceover" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "Marketing teams have always run into the same wall: a strategy demands more assets than the team can make. Every campaign, every channel, every locale wants its own copy, its own image, its own cut of the video. Hiring scales linearly. Calendars don't.",
          "Generative models break that wall — but only if you treat them as a production line, not as a magic box.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "A real content system has three layers: <em>brand</em> (the rules — voice, palette, dos and don'ts), <em>brief</em> (this week's campaign — audience, message, channels), and <em>generation</em> (the model calls themselves). The art is in the first two; the model just executes.",
        ],
        diagram: "content-pipeline",
        bodyAfter: [
          "Each generation step is anchored by a brand prompt that's the same every time. The brief changes. The output is consistent because the constants are.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A DTC sleepwear brand used to ship 4 product pages a month. Each page took: photographer, copywriter, designer, layout pass — about a week.",
          "Now: the photo session still happens (real photography matters), but the copywriting, alt text, social variants, and 6 locale translations all come from a content pipeline anchored by a brand prompt. 20 product pages a month, no quality drop.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to use it",
        body: [
          "Not for content where the source <em>is</em> the value — investigative reporting, original interviews, expert opinion. Generated content is a force multiplier on top of human authorship, not a replacement.",
          "And don't generate when you can't review. Volume without QA is just spam at speed.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "Which is the most reliable predictor of high-quality generated content?",
          options: [
            { id: "A", t: "A bigger model.", correct: false, why: "Helps a little; not the lever." },
            { id: "B", t: "A clear brand prompt and a fixed brief structure.", correct: true, why: "Constants drive consistency. The model is just executing." },
            { id: "C", t: "Lots of emoji.", correct: false, why: "No." },
            { id: "D", t: "Generating in batches of 100.", correct: false, why: "Scale doesn't replace structure." },
          ],
        },
      },
    ],
  },

  // ─────────────────────────────────────── 12 AEO / GEO ────────
  {
    id: "12",
    slug: "aeo-geo",
    name: "AEO / GEO",
    longName: "AI Search Optimization",
    cluster: "distribution",
    one: "SEO, but for ChatGPT and Perplexity instead of Google.",
    solves: "Being invisible in AI answers when buyers stop clicking blue links.",
    tldr: "When buyers ask an AI \"what's the best X?\", you want the answer to mention you. That's a different optimization game from ranking on a search-results page — you're optimizing to be cited, summarized, and remembered.",
    readMin: 5,
    difficulty: "Applied",
    buildsOn: ["11"],
    pairsWith: [],
    tools: [
      { name: "Searchable", what: "AEO analytics" },
      { name: "Outranking", what: "content optimization" },
      { name: "NeuronWriter", what: "answer-engine prompts" },
      { name: "Screaming Frog", what: "site auditing" },
    ],
    sections: [
      {
        n: "§ 1", title: "The problem it solves",
        body: [
          "More buyers are starting their research inside an AI: \"What CRM is best for a 50-person sales team?\" The AI gives a three-paragraph answer with a few brands named. The buyer never visits a search results page. If you're not in the answer, you're not in the consideration set.",
          "AEO (Answer Engine Optimization) and GEO (Generative Engine Optimization) are the practices of being included.",
        ],
      },
      {
        n: "§ 2", title: "How it works",
        body: [
          "AI answers are built by retrieving sources — public webpages, your site, third-party reviews — and synthesizing them. Inclusion is influenced by three things:",
        ],
        diagram: "aeo-factors",
        bodyAfter: [
          "Tactically: write content that answers questions in the way an AI can quote, get covered by the third-party sources AIs trust, and add structured data so machines can parse you cleanly.",
        ],
      },
      {
        n: "§ 3", title: "A real example",
        body: [
          "A B2B HR-tech company tracked which queries their buyers actually ask AI assistants — \"best onboarding software for remote teams,\" \"how to roll out HRIS to a 200-person org.\" They rewrote their highest-impact pages in a Q&A structure, secured 3 third-party comparison features, and added schema markup.",
          "Three months later: cited in 31% of answers to those queries vs. 4% before. Direct demo requests from \"AI search\" attribution roughly doubled.",
        ],
      },
      {
        n: "§ 4", title: "When NOT to obsess over it",
        body: [
          "If your audience doesn't research with AI yet — niche industrial, regulated, deeply offline buying — AEO is a marginal investment. SEO and direct relationships still do the work.",
          "Also: don't game it. AI engines downrank pages that look written for AI, and the sources they trust are the ones humans trust.",
        ],
      },
      {
        n: "§ 5", title: "Check yourself",
        quiz: {
          q: "Best move to show up more in ChatGPT answers about your category?",
          options: [
            { id: "A", t: "Stuff your homepage with keywords.", correct: false, why: "That's old SEO and AI engines see through it." },
            { id: "B", t: "Publish clear answers to the questions your buyers actually ask, and earn third-party coverage.", correct: true, why: "Clarity + trusted sources is exactly how AI engines pick what to cite." },
            { id: "C", t: "Buy ads on Google.", correct: false, why: "Different surface entirely." },
            { id: "D", t: "Add more emoji.", correct: false, why: "Still no." },
          ],
        },
      },
    ],
  },
];

export const CLUSTERS = {
  foundation:   { label: "Foundations",       blurb: "Talk to one model, well." },
  knowledge:    { label: "Knowledge",         blurb: "Connect AI to your data." },
  agents:       { label: "Agents",            blurb: "Plan, act, coordinate." },
  tooling:      { label: "Tooling",           blurb: "Live in the real stack." },
  operations:   { label: "Operations",        blurb: "Keep the lights on." },
  distribution: { label: "Distribution",      blurb: "Reach humans through AI." },
};

