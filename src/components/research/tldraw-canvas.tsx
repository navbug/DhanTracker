"use client";

import { useEffect, useRef, useCallback } from "react";
import { Tldraw, type Editor } from "tldraw";
import "tldraw/tldraw.css";
import { useAutoSaveCanvas, type AutoSavePayload } from "@/hooks/use-research";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const AUTOSAVE_DEBOUNCE_MS = 1000; // save this long after the last change...
const AUTOSAVE_MAX_WAIT_MS = 4000; // ...but never wait longer than this while editing continuously
const RETRY_DELAY_MS = 5000; // after a failed save
const THUMBNAIL_DELAY_MS = 1500; // refresh the card preview once editing goes quiet

type SaveStatus = "saved" | "saving" | "unsaved" | "error";

// ─── THUMBNAIL CAPTURE ───────────────────────────────────────────────────────

async function captureThumbnail(editor: Editor): Promise<string | null> {
  try {
    const shapeIds = editor.getCurrentPageShapeIds();
    if (!shapeIds || shapeIds.size === 0) return null;

    // tldraw v3 API — use getSvgElement. Fall back gracefully if API differs.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const editorAny = editor as any;
    const getSvgFn =
      editorAny.getSvgElement ??
      editorAny.getSvg ??
      editorAny.exportSvg;

    if (typeof getSvgFn !== "function") return null;

    const svg = await getSvgFn.call(editor, [...shapeIds], {
      background: true,
      padding: 16,
      scale: 0.35,
    });

    if (!svg) return null;

    const svgStr = new XMLSerializer().serializeToString(svg);
    const encoded = btoa(unescape(encodeURIComponent(svgStr)));
    return `data:image/svg+xml;base64,${encoded}`;
  } catch {
    // Thumbnail capture is optional — never break auto-save
    return null;
  }
}

// ─── AUTOSAVER ────────────────────────────────────────────────────────────────
// Tracks edits with a version counter instead of comparing snapshots. The
// status is only ever "saved" when the newest edit has actually been stored:
//
//   • an edit made WHILE a save is in flight keeps the status at "unsaved" when
//     that save returns (the old code flipped to "Saved" here, even though the
//     newest edits hadn't been sent yet — the premature green tick);
//   • only one save is on the wire at a time, so an older snapshot can't land
//     after (and overwrite) a newer one;
//   • the canvas is saved first and on its own — the (slow) thumbnail is a
//     separate follow-up request and no longer delays or gates the save.

interface AutosaverDeps {
  getEditor: () => Editor | null;
  save: (payload: AutoSavePayload) => Promise<unknown>;
  onStatus: (status: SaveStatus) => void;
}

function createAutosaver(deps: AutosaverDeps) {
  let version = 0; // bumped on every document change
  let savedVersion = 0; // newest version known to be stored on the server
  let inflight: Promise<unknown> | null = null;
  let disposed = false;

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let maxWaitTimer: ReturnType<typeof setTimeout> | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let thumbTimer: ReturnType<typeof setTimeout> | null = null;

  const clearSaveTimers = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    if (maxWaitTimer) clearTimeout(maxWaitTimer);
    if (retryTimer) clearTimeout(retryTimer);
    debounceTimer = maxWaitTimer = retryTimer = null;
  };

  const schedule = () => {
    if (disposed) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(run, AUTOSAVE_DEBOUNCE_MS);
    if (!maxWaitTimer) maxWaitTimer = setTimeout(run, AUTOSAVE_MAX_WAIT_MS);
  };

  async function run() {
    clearSaveTimers();
    const editor = deps.getEditor();
    if (disposed || !editor || inflight) return; // finishing save will reschedule if needed

    if (version === savedVersion) {
      deps.onStatus("saved");
      return;
    }

    const startVersion = version;
    deps.onStatus("saving");

    const request = deps.save({ canvas: editor.store.getSnapshot() });
    inflight = request;
    try {
      await request;
      savedVersion = startVersion;
    } catch {
      inflight = null;
      if (!disposed) {
        deps.onStatus("error");
        retryTimer = setTimeout(run, RETRY_DELAY_MS);
      }
      return;
    }
    inflight = null;
    if (disposed) return;

    if (version !== savedVersion) {
      // Edited again while saving — those edits are NOT stored yet.
      deps.onStatus("unsaved");
      schedule();
    } else {
      deps.onStatus("saved");
      scheduleThumbnail(startVersion);
    }
  }

  const scheduleThumbnail = (forVersion: number) => {
    if (thumbTimer) clearTimeout(thumbTimer);
    thumbTimer = setTimeout(async () => {
      const editor = deps.getEditor();
      if (disposed || !editor || version !== forVersion) return; // edited since — next save refreshes it
      const thumbnail = await captureThumbnail(editor);
      if (!thumbnail || disposed || version !== forVersion) return;
      try {
        await deps.save({ thumbnail });
      } catch {
        /* the preview is optional — never affects save status */
      }
    }, THUMBNAIL_DELAY_MS);
  };

  return {
    /** Call on every document change. */
    notifyChange() {
      version++;
      if (thumbTimer) clearTimeout(thumbTimer);
      deps.onStatus("unsaved");
      schedule();
    },

    hasUnsavedChanges() {
      return version !== savedVersion || inflight !== null;
    },

    /**
     * Push any unsaved edits out right now (tab hidden/closing, or leaving the
     * board). keepalive lets the request survive a page unload; for in-app
     * navigation we first wait for any save already on the wire so an older
     * snapshot can't arrive after this newer one.
     */
    flush({ keepalive }: { keepalive: boolean }) {
      if (version === savedVersion) return;
      const editor = deps.getEditor();
      if (!editor) return;
      clearSaveTimers();

      const startVersion = version;
      const canvas = editor.store.getSnapshot();
      const send = () =>
        deps
          .save({ canvas, keepalive })
          .then(() => {
            savedVersion = Math.max(savedVersion, startVersion);
          })
          .catch(() => undefined);

      if (inflight && !keepalive) {
        inflight.then(send, send);
      } else {
        void send();
      }
    },

    dispose() {
      disposed = true;
      clearSaveTimers();
      if (thumbTimer) clearTimeout(thumbTimer);
    },
  };
}

type Autosaver = ReturnType<typeof createAutosaver>;

// ─── PROPS ───────────────────────────────────────────────────────────────────

interface TldrawCanvasProps {
  boardId: string;
  initialSnapshot?: unknown;
  onSaveStatusChange?: (status: SaveStatus) => void;
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export function TldrawCanvas({
  boardId,
  initialSnapshot,
  onSaveStatusChange,
}: TldrawCanvasProps) {
  const { mutateAsync: save } = useAutoSaveCanvas(boardId);

  const editorRef = useRef<Editor | null>(null);
  const saverRef = useRef<Autosaver | null>(null);

  // Always call the latest callbacks without re-creating the saver/handlers
  const saveRef = useRef(save);
  const statusRef = useRef(onSaveStatusChange);
  useEffect(() => {
    saveRef.current = save;
    statusRef.current = onSaveStatusChange;
  });

  const getSaver = useCallback((): Autosaver => {
    if (!saverRef.current) {
      saverRef.current = createAutosaver({
        getEditor: () => editorRef.current,
        save: (payload) => saveRef.current(payload),
        onStatus: (status) => statusRef.current?.(status),
      });
    }
    return saverRef.current;
  }, []);

  // ── Never lose edits when the tab hides/closes or you leave the board ─────
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") getSaver().flush({ keepalive: true });
    };
    const onPageHide = () => getSaver().flush({ keepalive: true });
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      const saver = getSaver();
      if (saver.hasUnsavedChanges()) {
        saver.flush({ keepalive: true });
        // Standard browser prompt as a last line of defence
        e.preventDefault();
        e.returnValue = "";
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("beforeunload", onBeforeUnload);

      // Leaving the board in-app (e.g. "← Boards"): the old code cancelled the
      // pending save here, silently dropping the last edits. Flush instead.
      const saver = saverRef.current;
      if (saver) {
        saver.flush({ keepalive: false });
        saver.dispose();
        saverRef.current = null;
      }
    };
  }, [boardId, getSaver]);

  // ── Editor mount ─────────────────────────────────────────────────────────
  const handleMount = useCallback(
    (editor: Editor) => {
      editorRef.current = editor;

      // Restore saved canvas
      if (initialSnapshot) {
        try {
          editor.store.loadSnapshot(
            initialSnapshot as Parameters<typeof editor.store.loadSnapshot>[0]
          );
          // Fit to content after a short delay (canvas needs to settle)
          setTimeout(() => {
            try {
              editor.zoomToFit({ animation: { duration: 200 } });
            } catch {
              // zoomToFit may not have the animation option in all versions
              try { editor.zoomToFit(); } catch { /* ignore */ }
            }
          }, 100);
        } catch (e) {
          console.warn("[Tldraw] Could not restore snapshot:", e);
        }
      }

      statusRef.current?.("saved");

      // Listen for document changes only (not camera/selection changes)
      const unlisten = editor.store.listen(
        () => { getSaver().notifyChange(); },
        { scope: "document" }
      );

      return () => unlisten();
    },
    [initialSnapshot, getSaver]
  );

  return (
    <div className="w-full h-full">
      <Tldraw onMount={handleMount} />
    </div>
  );
}
