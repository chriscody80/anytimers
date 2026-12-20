"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addComment, deleteComment } from "@/app/actions";
import { ago } from "@/lib/tab";
import { ActBtn, SubmitButton } from "./forms";

export type ThreadItem = { id: string; author: string; name: string; body: string; at: string };

/**
 * Comment thread under a bet. Collapsed it shows the count and the latest comment;
 * open it to read everything and add one. Pass `bet` for a 1-on-1 bet or `group` for a group bet.
 */
export function CommentThread({
  crew, bet, group, items, me, isAdmin,
}: {
  crew: string; bet?: string; group?: string; items: ThreadItem[]; me: string; isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(addComment, null);
  const form = useRef<HTMLFormElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const id = bet ?? group ?? "";

  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);

  const last = items[items.length - 1];
  const who = (c: ThreadItem) => (c.author === me ? "You" : c.name);

  if (!open) {
    return (
      <button type="button" className="thread-peek" onClick={() => { setOpen(true); setTimeout(() => box.current?.focus(), 0); }}
        aria-expanded={false} aria-controls={`thread-${id}`}>
        <span className="thread-count">{items.length ? `${items.length} comment${items.length === 1 ? "" : "s"}` : "Comment"}</span>
        {last && <span className="thread-last"><strong>{who(last)}:</strong> {last.body}</span>}
      </button>
    );
  }

  return (
    <div className="thread" id={`thread-${id}`}>
      <div className="thread-head">
        <span className="label">{items.length ? `${items.length} comment${items.length === 1 ? "" : "s"}` : "Comments"}</span>
        <button type="button" className="btn btn-text" onClick={() => setOpen(false)} aria-expanded={true} aria-controls={`thread-${id}`}>Hide</button>
      </div>
      {items.length > 0 && (
        <ul className="comments">
          {items.map((c) => (
            <li key={c.id} className={c.author === me ? "mine-c" : undefined}>
              <div className="c-meta">
                <strong>{who(c)}</strong>
                <time dateTime={c.at} suppressHydrationWarning>{ago(c.at)}</time>
                {(c.author === me || isAdmin) && (
                  <ActBtn action={deleteComment} fields={{ crew, comment: c.id }} variant="text" confirm="Tap again to delete">Delete</ActBtn>
                )}
              </div>
              <p className="c-body">{c.body}</p>
            </li>
          ))}
        </ul>
      )}
      <form ref={form} action={formAction} className="c-form" noValidate>
        <input type="hidden" name="crew" value={crew} />
        {bet && <input type="hidden" name="bet" value={bet} />}
        {group && <input type="hidden" name="group" value={group} />}
        <label className="sr-only" htmlFor={`c-${id}`}>Add a comment</label>
        <textarea ref={box} id={`c-${id}`} name="body" rows={1} maxLength={500} placeholder={items.length ? "Reply…" : "Talk some trash…"}
          onKeyDown={(e) => {
            // Ctrl/Cmd + Enter sends on a keyboard; plain Enter is a new line (phones have no other way to make one).
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.current?.requestSubmit(); }
          }} />
        <SubmitButton>Send</SubmitButton>
      </form>
      {state?.error && <p className="err" role="alert">{state.error}</p>}
    </div>
  );
}
