"use client";

import { useState } from "react";

import type { BlogComment } from "@/data/blogs";

interface BlogCommentsProps {
  blogId: string;
  initialComments: BlogComment[];
  heading: string;
  placeholder: string;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function Avatar({ name, small = false }: { name: string; small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-deep font-semibold text-white ${
        small ? "h-8 w-8 text-caption" : "h-10 w-10 text-small"
      }`}
    >
      {initials(name)}
    </span>
  );
}

interface CommentFormProps {
  placeholder: string;
  submitLabel?: string;
  autoFocus?: boolean;
  submitting?: boolean;
  onSubmit: (author: string, text: string) => Promise<boolean>;
  onCancel?: () => void;
}

function CommentForm({
  placeholder,
  submitLabel = "Respond",
  autoFocus = false,
  submitting = false,
  onSubmit,
  onCancel,
}: CommentFormProps) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");

  const canSubmit = name.trim() !== "" && text.trim() !== "" && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const ok = await onSubmit(name.trim(), text.trim());
    if (ok) setText("");
  };

  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-sm focus-within:border-brand-blue">
      <input
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Your name"
        aria-label="Your name"
        maxLength={60}
        disabled={submitting}
        className="mb-3 w-full border-b border-line pb-2 text-small font-semibold text-brand-deep outline-none placeholder:font-normal placeholder:text-muted disabled:opacity-60"
      />

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label="Your response"
        autoFocus={autoFocus}
        rows={3}
        maxLength={2000}
        disabled={submitting}
        className="w-full resize-y text-small text-ink outline-none placeholder:text-muted disabled:opacity-60"
      />

      <div className="mt-3 flex items-center justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full px-4 py-2 text-small text-muted transition-colors hover:text-brand-deep disabled:cursor-not-allowed disabled:opacity-40"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="rounded-full bg-brand-blue px-5 py-2 text-small font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? "Posting…" : submitLabel}
        </button>
      </div>
    </div>
  );
}

interface CommentItemProps {
  comment: BlogComment;
  isReply?: boolean;
  onReply?: (parentId: string, author: string, text: string) => Promise<boolean>;
}

function CommentItem({ comment, isReply = false, onReply }: CommentItemProps) {
  const [replying, setReplying] = useState(false);
  const [submittingReply, setSubmittingReply] = useState(false);

  return (
    <div className="flex gap-4">
      <Avatar name={comment.author} small={isReply} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <p className="text-small font-semibold text-brand-deep">
            {comment.author}
          </p>
          <time dateTime={comment.createdAt} className="text-caption text-muted">
            {formatDate(comment.createdAt)}
          </time>
        </div>

        <p className="mt-2 whitespace-pre-line break-words text-small leading-relaxed text-ink/90">
          {comment.text}
        </p>

        {!isReply && onReply && (
          <div className="mt-3 flex items-center gap-5 text-caption text-muted">
            <button
              type="button"
              disabled={submittingReply}
              onClick={() => setReplying((value) => !value)}
              className="transition-colors hover:text-brand-deep disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reply
            </button>
          </div>
        )}

        {replying && onReply && (
          <div className="mt-4">
            <CommentForm
              placeholder={`Reply to ${comment.author}`}
              submitLabel="Reply"
              autoFocus
              submitting={submittingReply}
              onCancel={() => setReplying(false)}
              onSubmit={async (author, text) => {
                if (submittingReply) return false;
                setSubmittingReply(true);
                try {
                  const ok = await onReply(comment.id, author, text);
                  if (ok) setReplying(false);
                  return ok;
                } finally {
                  setSubmittingReply(false);
                }
              }}
            />
          </div>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-6 space-y-6 border-l-2 border-line pl-5">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} isReply />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BlogComments({
  blogId,
  initialComments,
  heading,
  placeholder,
}: BlogCommentsProps) {
  const [comments, setComments] = useState<BlogComment[]>(initialComments);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const countTotal = (list: BlogComment[]) =>
    list.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0);

  const total = countTotal(comments);

  const broadcastTotal = (nextList: BlogComment[]) => {
    window.dispatchEvent(
      new CustomEvent("blog-comment-change", {
        detail: { blogId, total: countTotal(nextList) },
      }),
    );
  };

  const addComment = async (author: string, text: string): Promise<boolean> => {
    if (submitting) return false;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/blogs/${blogId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.comment) {
        setError(data.error || "Could not post comment.");
        return false;
      }
      const next = [data.comment as BlogComment, ...comments];
      setComments(next);
      broadcastTotal(next);
      return true;
    } catch {
      setError("Network error while posting comment.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const addReply = async (
    parentId: string,
    author: string,
    text: string,
  ): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch(`/api/blogs/${blogId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, text, parentId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.comment) {
        setError(data.error || "Could not post reply.");
        return false;
      }
      const next = comments.map((comment) =>
        comment.id === parentId
          ? {
              ...comment,
              replies: [...(comment.replies ?? []), data.comment as BlogComment],
            }
          : comment,
      );
      setComments(next);
      broadcastTotal(next);
      return true;
    } catch {
      setError("Network error while posting reply.");
      return false;
    }
  };

  return (
    <section id="comments" className="scroll-mt-28" aria-label={heading}>
      <h2 className="mb-8 font-heading text-h3 font-bold text-brand-deep">
        {heading} ({total})
      </h2>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-small text-red-700">
          {error}
        </p>
      )}

      <CommentForm
        placeholder={placeholder}
        submitting={submitting}
        onSubmit={addComment}
      />

      {comments.length > 0 && (
        <div className="mt-10 space-y-10">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} onReply={addReply} />
          ))}
        </div>
      )}
    </section>
  );
}