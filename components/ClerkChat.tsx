"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import MallButtons from "./MallButtons";
import ProductImage from "./ProductImage";
import { start, type ClerkReply } from "@/lib/clerk-types";

type Entry =
  | { kind: "clerk" | "you"; text: string }
  | { kind: "picks"; picks: ClerkReply["picks"] };

function toEntries(answer: ClerkReply): Entry[] {
  const entries: Entry[] = answer.messages.map((text) => ({ kind: "clerk", text }));
  if (answer.picks.length > 0) entries.push({ kind: "picks", picks: answer.picks });
  return entries;
}

/** 店員ガイドの会話画面。選択肢を押すか、短い文を入力して進める。会話の処理はサーバー側（/api/clerk）で行う。 */
export default function ClerkChat({ imageBase }: { imageBase: string }) {
  const [current, setCurrent] = useState<ClerkReply>(start);
  const [log, setLog] = useState<Entry[]>(() => toEntries(start()));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (input: { optionId?: string; text?: string }, label: string) => {
    if (busy) return;
    setBusy(true);
    setText("");
    const restarted = input.optionId === "restart";
    if (!restarted) setLog((previous) => [...previous, { kind: "you", text: label }]);
    try {
      const response = await fetch("/api/clerk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: current.state, input }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const answer = (await response.json()) as ClerkReply;
      setLog((previous) => [...(restarted ? [] : previous), ...toEntries(answer)]);
      setCurrent(answer);
    } catch {
      setLog((previous) => [...previous, { kind: "clerk", text: "うまく受け取れませんでした。もう一度お試しください。" }]);
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (value) void send({ text: value }, value);
  };

  return (
    <div className="clerk">
      <div className="clerk-log" aria-live="polite">
        {log.map((entry, index) =>
          entry.kind === "picks" ? (
            <div key={index} className="clerk-picks">
              {entry.picks.map((pick) => (
                <div key={pick.id} className="clerk-pick">
                  <ProductImage src={`${imageBase}/${pick.id}_s.jpg`} alt="" />
                  <div>
                    <p className="clerk-pick-name">
                      {pick.featured ? (
                        <Link href={`/p/${pick.id}`}>
                          {pick.maker} {pick.name}
                        </Link>
                      ) : (
                        `${pick.maker} ${pick.name}`
                      )}
                    </p>
                    <p className="note">{pick.reason}</p>
                    <MallButtons productId={pick.id} variant="compact" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p key={index} className={entry.kind === "you" ? "bubble bubble-you" : "bubble"}>
              {entry.text}
            </p>
          ),
        )}
        {/* 返事を待つあいだの印（3つの点） */}
        {busy && (
          <p className="bubble typing" aria-label="返事を用意しています">
            <span />
            <span />
            <span />
          </p>
        )}
      </div>
      <div className="chips">
        {current.options.map((option) => (
          <button key={option.id} type="button" className="chip" disabled={busy} onClick={() => void send({ optionId: option.id }, option.label)}>
            {option.label}
          </button>
        ))}
      </div>
      {current.placeholder && (
        <form className="clerk-form" onSubmit={submit}>
          <label className="vh" htmlFor="clerk-text">
            店員への相談内容
          </label>
          <input id="clerk-text" type="text" value={text} onChange={(event) => setText(event.target.value)} placeholder={current.placeholder} maxLength={80} />
          <button type="submit" disabled={busy}>
            送信
          </button>
        </form>
      )}
    </div>
  );
}
