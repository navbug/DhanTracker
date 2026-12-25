"use client";

import { useState } from "react";
import { Pencil, Trash2, ImageOff } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useDeleteTradeSetup } from "@/hooks/use-trade-setups";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/index";
import { SETUP_STAGE_LABELS, type TradeSetupPost, type SetupStage } from "@/types";

const STAGE_BADGE_VARIANT: Record<SetupStage, "warning" | "profit" | "secondary"> = {
  UPCOMING: "warning",
  LIVE: "profit",
  PAST: "secondary",
};

// Full-width, natural-aspect-ratio chart so the whole screenshot is visible
// (no letterboxing / cropping) and as large as the modal allows.
function ChartImage({ label, url }: { label: string; url: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="w-full">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1">
        {label}
      </p>
      {failed ? (
        <div className="w-full aspect-video rounded-lg border border-border bg-muted flex flex-col items-center justify-center gap-1.5">
          <ImageOff className="size-7 text-muted-foreground/30" />
          <p className="text-xs text-muted-foreground/60">Image could not be loaded</p>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={label}
          className="w-full h-auto rounded-lg border border-border bg-muted"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

interface TradeSetupViewModalProps {
  post: TradeSetupPost | null;
  isAdmin: boolean;
  onClose: () => void;
  onEdit: (post: TradeSetupPost) => void;
}

export function TradeSetupViewModal({ post, isAdmin, onClose, onEdit }: TradeSetupViewModalProps) {
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const deleteMutation = useDeleteTradeSetup();

  if (!post) return null;

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(post.id);
    setDeleteConfirm(false);
    onClose();
  };

  // One image by default. A second one is only shown when it has actually
  // been uploaded (Past setups with a result chart) — stacked vertically.
  const hasResultImage = Boolean(post.resultChartImageUrl);

  return (
    <>
      <Dialog open={Boolean(post)} onOpenChange={onClose}>
        <DialogContent className="w-[96vw] max-w-[1500px] max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-2 flex-wrap pr-6">
              <DialogTitle className="text-base font-semibold">
                <span className="font-mono">{post.stockSymbol}</span>
                {post.description && (
                  <span className="text-muted-foreground font-normal"> — {post.description}</span>
                )}
              </DialogTitle>
              <Badge variant={STAGE_BADGE_VARIANT[post.stage]}>{SETUP_STAGE_LABELS[post.stage]}</Badge>
            </div>
            {post.companyName && (
              <p className="text-sm text-muted-foreground">{post.companyName}</p>
            )}
          </DialogHeader>

          <div className="flex flex-col gap-5">
            <ChartImage
              label={hasResultImage ? "Before entry" : "Chart"}
              url={post.chartImageUrl}
            />
            {hasResultImage && (
              <ChartImage label="After result" url={post.resultChartImageUrl as string} />
            )}
          </div>

          <p className="text-xs text-muted-foreground/60">
            Published {formatDate(post.createdAt)}
          </p>

          {isAdmin && (
            <DialogFooter className="gap-2 pt-2 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => onEdit(post)}
              >
                <Pencil className="size-3.5" />
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="gap-1.5"
                onClick={() => setDeleteConfirm(true)}
              >
                <Trash2 className="size-3.5" />
                Delete
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {isAdmin && (
        <Dialog open={deleteConfirm} onOpenChange={setDeleteConfirm}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Delete this trade setup?</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              <span className="font-mono font-medium text-foreground">{post.stockSymbol}</span> will
              be permanently removed for all users.
            </p>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                loading={deleteMutation.isPending}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
