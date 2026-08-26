# Teaser copy, flexible Past conversion, wider view modal — file manifest

Extract into your project root, overwriting matching paths. No schema or
env changes this time — just these 5 files.

## Modified

| File | What changed |
|---|---|
| `src/components/trade-setups/trade-setups-client.tsx` | Teaser card no longer shows a count — just "More upcoming setups are Premium-only" |
| `src/components/trade-setups/trade-setup-view-modal.tsx` | Widened to `max-w-5xl` so the two Past screenshots are much bigger; missing result image now shows a dashed-border "No result image uploaded yet" placeholder instead of hiding the second slot entirely |
| `src/components/trade-setups/trade-setup-form-modal.tsx` | Result Chart Image is no longer required for Past — label now reads "(optional — add once the outcome is known)" |
| `src/app/api/trade-setups/route.ts` | Removed the server-side rule requiring a result image on create for Past |
| `src/app/api/trade-setups/[id]/route.ts` | Removed the same rule on edit — converting Upcoming/Live → Past no longer blocks on having a result screenshot ready |

## How the pieces fit together

- **Converting stages**: this already worked — editing any setup lets you
  pick Upcoming, Live, or Past freely via the same category selector used
  when creating one. The real blocker was the "Past requires 2 images"
  rule, which is what's fixed here.
- **The watermark**: if you convert an Upcoming/Live setup to Past (or
  create one as Past) without a result screenshot yet, the view modal shows
  a dashed placeholder in that slot instead of erroring or hiding it. Edit
  the setup again whenever you have the result screenshot — it'll show up
  in that slot from then on.
- **No data migration needed**: `resultChartImageUrl` was already nullable
  in the schema; only the app-level validation required it. Nothing to run.
