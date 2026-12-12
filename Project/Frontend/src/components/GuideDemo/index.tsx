import {
  Collapse,
  Field,
  Stage,
  Stream,
  Text,
  Window,
  type Act,
} from "./kit";
import "./chat.css";

const Q = "How do I invite a teammate?";
const A = "In Admin Panel, select Team. Enter their name, email and a temporary password. Select Add\u00a0Agent.";
const WORDS = A.split(" ").length;

type S = {
  draft: string;
  sent: boolean;
  phase: "idle" | "thinking" | "answer";
  words: number;
  sources: boolean;
};

const initial: S = {
  draft: "",
  sent: false,
  phase: "idle",
  words: 0,
  sources: false,
};
const poster: S = {
  draft: "",
  sent: true,
  phase: "answer",
  words: WORDS,
  sources: true,
};

async function script(a: Act<S>) {
  await a.wait(700);
  a.mark("type");
  await a.type("draft", Q, { interval: 60 });
  await a.wait(400);
  a.mark("send");
  a.put({ sent: true, draft: "" });
  await a.wait(450);
  a.put({ phase: "thinking" });
  await a.wait(1100);
  a.mark("stream");
  a.put({ phase: "answer" });
  for (let i = 1; i <= WORDS; i++) {
    a.put({ words: i });
    await a.wait(85);
  }
  await a.wait(300);
  a.mark("sources");
  a.put({ sources: true });
  await a.wait(3100);
}

export default function GuideDemo() {
  return (
    <Stage
      width={480}
      height={380}
      compact={{ below: 425, width: 358, height: 324 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      className="ac"
    >
      {(s) => (
        <Window title="Support chat" toolbar={<img src="/favicon.svg" width={18} height={18} alt=""/>} className="ac-win">
          <div className="ac-body">
            <div className="ac-thread">
              <Collapse open={!s.sent} from="above">
                <div className="ac-welcome">
                  <img src="/favicon.svg" width={30} height={30} alt=""/>
                  <Text>Hi! How can I help with your workspace?</Text>
                </div>
              </Collapse>
              <Collapse open={s.sent} reveal="drop" from="below">
                <div className="ac-q">
                  <Text>{Q}</Text>
                </div>
              </Collapse>
              {/* Thinking is one line; the answer opens to its own height as
                  Thinking closes, so the thread grows once, smoothly, and the
                  earlier turns move up with it. Before the send neither takes
                  any room */}
              <Collapse open={s.phase === 'thinking'}>
                <Text className="ac-thinking">Checking the team guide...</Text>
              </Collapse>
              <Collapse open={s.phase === 'answer'}>
                <div className="ac-a" data-on>
                  <Stream className="ac-stream" text={A} count={s.words} />
                  <div className="ac-sources" data-on={s.sources || undefined}>
                    <span className="ac-source">Team guide</span>
                    <span className="ac-source">Workspace FAQs</span>
                  </div>
                </div>
              </Collapse>
            </div>
            <Field
              className="ac-composer"
              value={s.draft}
              placeholder="Ask a question"
              focused={!s.sent}
            />
          </div>
        </Window>
      )}
    </Stage>
  );
}
