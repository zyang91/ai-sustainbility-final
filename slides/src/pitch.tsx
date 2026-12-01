import { R, type SlideDef } from "./deck";
import { ArchiveTimeline, CerChart, EvalGrid, PassageMap, TwoThemes } from "./charts";
import { DemoReplay } from "./interactive";
import { Claim, Route, Stat } from "./slides";

// The ten-minute pitch: ten slides, about a minute each. The speaking script,
// with the key presses, is docs/pitch_script.md. Keep the two in step.

const WHY = "Why";
const HOW = "How";
const RES = "Results";
const RAG = "Assistant";
const NEXT = "Next";

export const pitch: SlideDef[] = [
  // ------------------------------------------------------------ 1 · title (0:25)
  {
    id: "title", part: WHY, title: "Title",
    render: () => (
      <>
        <div className="only-print title-field" />
        <img className="title-bg" src="img/1948_physical_dev_report_p0005_b05.jpg" alt="" />
        <div className="years">1948<br />2018</div>
        <div className="only-aid stamp" style={{ left: 1010, top: 520 }}>Final pitch<br /><span style={{ fontSize: 34 }}>10 minutes</span><br />University Archives</div>
        <div className="only-aid pencil" style={{ left: 1130, top: 330, fontSize: 46, transform: "rotate(6deg)" }}>1,787 pages,<br />one question<br />box ↙</div>
        <p className="note" style={{ position: "relative", fontSize: 18 }}>AI for Urban Sustainability · Final project · 2026</p>
        <h1 style={{ marginTop: "auto", position: "relative", maxWidth: 1050 }}>Ask seventy years of Penn's campus plans</h1>
        <p className="lede" style={{ position: "relative", maxWidth: 900 }}>A scanned archive made searchable, with every answer tied to its page.</p>
        <p className="body mt-m" style={{ position: "relative" }}>Zhanchao Yang</p>
      </>
    ),
  },

  // ------------------------------------------------------------ 2 · problem (1:05)
  {
    id: "p-problem", part: WHY, title: "The problem", steps: 1,
    render: () => (
      <>
        <h2>The record exists. Nobody can search it.</h2>
        <p className="lede">When did Penn stop planning for cars and start planning for people on foot?</p>
        <div className="mt-m"><ArchiveTimeline /></div>
        <R at={1} className="row mt-auto" style={{ gap: 90, marginBottom: 6 }}>
          <Stat n="17">plans, 1948 to 2018</Stat>
          <Stat n="1,787">pages</Stat>
          <Stat n="1,503">of them are images: every plan before 2006</Stat>
        </R>
      </>
    ),
  },

  // ------------------------------------------------------------ 3 · approach (1:00)
  {
    id: "p-pipeline", part: HOW, title: "The pipeline", steps: 3,
    render: () => (
      <>
        <h2>One pipeline, from scanned page to cited answer</h2>
        <Route at={[0, 1, 2, 3]} stations={[
          ["Read", "PP-OCRv6", "open-source OCR on a laptop CPU"],
          ["Check", "92 paragraphs", "typed by hand, to score the OCR"],
          ["Compare", "1,704 passages", "embedded, grouped by theme and period"],
          ["Ask", "llama3.1:8b", "a local model that must cite its pages"],
        ]} />
        <p className="note mt-auto" style={{ fontSize: 20 }}>Each stage is measured before the next one uses it. Open-source models only. Nothing leaves the laptop.</p>
      </>
    ),
  },

  // ------------------------------------------------------------ 4 · OCR (1:15)
  {
    id: "p-ocr", part: RES, title: "OCR", steps: 2,
    render: () => (
      <>
        <h2>Free OCR reads as well as a second typist</h2>
        <div className="row mt-l" style={{ gap: 90 }}>
          <CerChart />
          <div className="col grow" style={{ gap: 36 }}>
            <Stat big n="0.63 %">of characters wrong on pages the model never saw. Two people typing the same paragraph differ by 0.7 %.</Stat>
            <R at={1}><h3 style={{ fontSize: 34 }}>Fine-tuning on 209 hand-typed lines: 0.62 %. <em className="hl">A tie</em>, so nothing to train.</h3></R>
            <R at={2}><p className="small" style={{ fontSize: 21 }}>The risk that is left: a line the detector never sees. It causes about 62 of the 77 errors and leaves no trace in the text.</p></R>
          </div>
        </div>
      </>
    ),
  },

  // ------------------------------------------------------------ 5 · map (0:50)
  {
    id: "p-map", part: RES, title: "Passage map",
    render: () => (
      <>
        <h2 style={{ marginBottom: 28 }}>Seventy years of planning on one map</h2>
        <PassageMap />
      </>
    ),
  },

  // ------------------------------------------------------------ 6 · the answer to the opening question (1:05)
  {
    id: "p-parking", part: RES, title: "Parking and walking", steps: 1,
    render: () => (
      <>
        <h2>Parking never leaves. Walking grows from 1977.</h2>
        <div className="row mt-l" style={{ gap: 90 }}>
          <TwoThemes W={820} H={540} />
          <div className="col grow" style={{ gap: 40 }}>
            <Stat n="3–7 %">of every period's passages are about parking</Stat>
            <Stat n="4–7 % → 10–17 %">pedestrian circulation, in most plans after 1977</Stat>
            <R at={1}>
              <Stat n="2006">the first plan to name sustainability: 2 % of its period's passages</Stat>
              <p className="note mt-s" style={{ fontSize: 17 }}>Shares measure attention, not position.</p>
            </R>
          </div>
        </div>
      </>
    ),
  },

  // ------------------------------------------------------------ 7 · demo (1:30)
  {
    id: "p-demo", part: RAG, title: "The assistant",
    render: () => (
      <>
        <h2 style={{ fontSize: 48, marginBottom: 22 }}>Ask a question, get the answer and its page</h2>
        <div style={{ flex: 1, minHeight: 0 }}><DemoReplay /></div>
      </>
    ),
  },

  // ------------------------------------------------------------ 8 · evaluation (0:55)
  {
    id: "p-eval", part: RAG, title: "Evaluation", steps: 1,
    render: () => (
      <>
        <h2 style={{ marginBottom: 30 }}>Tested on 18 questions, three runs each</h2>
        <div className="row" style={{ gap: 90 }}>
          <EvalGrid />
          <div className="col grow" style={{ gap: 30 }}>
            <Stat n="37 / 39">runs put the right page in front of the model</Stat>
            <Stat n="34 / 39">answers had the right fact</Stat>
            <Stat n="30 / 39">cited the passage that holds it</Stat>
            <R at={1} className="row" style={{ gap: 56 }}>
              <Stat n={<span style={{ fontSize: 44 }}>6 / 9</span>}>unanswerable, declined</Stat>
              <Stat n={<span style={{ fontSize: 44, color: "var(--bad)" }}>0 / 3</span>}>parking across decades</Stat>
            </R>
          </div>
        </div>
      </>
    ),
  },

  // ------------------------------------------------------------ 9 · the failure (1:00)
  {
    id: "p-failure", part: RAG, title: "A failure", steps: 2, dark: true,
    render: () => (
      <>
        <p className="note" style={{ fontSize: 20 }}>Asked “What tuition did the 1961 plan propose?” · 3 of 3 runs</p>
        <div className="mt-l"><Claim /></div>
        <R at={1} className="mt-l">
          <p className="note" style={{ marginBottom: 10 }}>What passage [6] actually is: Table I, Existing and Projected Student <b>Enrollment</b>, 1960–70, p. 25 (OCR)</p>
          <p className="only-aid pencil" style={{ left: 1150, top: 330, fontSize: 48, transform: "rotate(-4deg)" }}>enrolment, not dollars!</p>
          <p className="table-ocr">… (3,190) (<mark>1,060</mark>) ( 900) (1,325) 4,250 2,225 6,475 (3,750) (<mark>1,250</mark>) (2,200) ( 600) …{"\n"}Graduate &amp; Professional 3,480 3,800 4,200 20.6</p>
        </R>
        <R at={2} className="mt-auto" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 40, maxWidth: 1200 }}>The automatic check passed: 1,250 is in the source. A number that appears is not a sentence that is supported.</h3>
        </R>
      </>
    ),
  },

  // ------------------------------------------------------------ 10 · close (0:55)
  {
    id: "p-close", part: NEXT, title: "What it gives, what is next", steps: 3,
    render: () => (
      <>
        <h2 style={{ marginBottom: 36 }}>A finding aid, not an oracle</h2>
        {[
          ["6 h", "A searchable archive without training anything", "pretrained open-source OCR, one laptop, no text sent anywhere"],
          ["37 / 39", "The right page in about ten seconds", "the citation is the product; the sentence above it still needs reading"],
          ["Next", "Check every claim against its passage, then other archives", "nothing in the pipeline is specific to Penn"],
        ].map(([n, h, p], i) => (
          <R key={h} at={i} className="numline" style={{ gridTemplateColumns: "300px 1fr" }}>
            <span className="n" style={{ fontSize: 76, color: "var(--penn-blue)" }}>{n}</span>
            <div><h3>{h}</h3><p>{p}</p></div>
          </R>
        ))}
        <R at={3} className="row mt-auto" style={{ alignItems: "baseline", justifyContent: "space-between" }}>
          <h3 style={{ fontSize: 44 }}>Thank you. Questions?</h3>
          <span className="mono small">github.com/zyang91/ai-sustainbility-final</span>
        </R>
      </>
    ),
  },
];
