# Premium feature removal — file manifest

Extract this into your project root, overwriting matching paths. Then
**delete** the files/folders listed below, since they no longer exist in
this delivery and aren't referenced by anything anymore.

## Files/folders to DELETE from your project

```
src/lib/razorpay.ts
src/lib/trade-setup-config.ts
src/app/api/payments/                    (whole folder — create-order, verify, webhook)
src/app/(dashboard)/premium/              (whole folder)
src/components/premium/                  (whole folder)
src/hooks/use-premium.ts
```

## New file

| File | Purpose |
|---|---|
| `src/hooks/use-admin-status.ts` | Replaces the admin-status part of the old `useSubscriptionStatus` — Trade Setups only needs to know `isAdmin`, nothing premium-related |

## Modified

| File | What changed |
|---|---|
| `prisma/schema.prisma` | Removed `premiumUntil`, `razorpayCustomerId` from `User`; removed the `Payment` model and `PaymentStatus` enum entirely. `isAdmin` and `TradeSetupPost` are untouched. |
| `.env.example` | Removed the whole Razorpay section |
| `package.json` | Removed the `razorpay` dependency |
| `src/types/index.ts` | Removed `SubscriptionStatus` and `TradeSetupListMeta` |
| `src/lib/auth.ts` | Removed `isPremiumActive()`. `requireAuth()`/`requireAdmin()` untouched |
| `src/hooks/use-trade-setups.ts` | `useTradeSetups` goes back to returning a flat array (no more `{ posts, meta }`) |
| `src/components/trade-setups/trade-setups-client.tsx` | Removed the Premium teaser, the lock icon on the Upcoming tab, and all premium-gating logic. Now uses `useAdminStatus` instead of the old subscription hook |
| `src/app/api/trade-setups/route.ts` | `GET` no longer limits or gates Upcoming — every stage returns everything to any logged-in user |
| `src/app/api/trade-setups/[id]/route.ts` | Same — no more premium check on single-item fetch |
| `src/app/api/subscription/status/route.ts` | Now just returns `{ isAdmin }` — kept under this path/shape deliberately, so re-adding Premium later is a small diff rather than a rename |

## What's unchanged

Trade Setups itself is fully intact: Upcoming/Live/Past tabs, admin create/
edit/delete, the warning banner, the wider view modal with the before/after
screenshots and watermark placeholder, and stage conversion via Edit. The
only thing removed is the paywall around Upcoming and the whole
Razorpay/Payment infrastructure — everyone now sees everything.

## Setup steps

```bash
npm install          # drops the razorpay package
npm run db:migrate    # drops premiumUntil/razorpayCustomerId from users, and the payments table entirely
```

That migration will show `payments` as a table to be dropped — that's
expected and correct, since the whole Payment model is gone. If you still
have real rows in that table you want to keep for records, export them
first (e.g. via `npx prisma studio` or a quick SQL `COPY`/export) before
running the migration.

When you're ready to bring Premium back (once KYC/Udyam is sorted), just
ask — I still have the full design from this build and can restore it
rather than starting over.
