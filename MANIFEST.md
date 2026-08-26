# WhatsApp feature removal — file manifest

Extract this into your project root, overwriting matching paths. Then run
the deletions and setup steps below.

## Files to DELETE from your project (no longer needed)

```
src/lib/twilio.ts
src/lib/notify-trade-setup.ts
src/app/api/subscription/whatsapp/route.ts   (delete the whole `whatsapp` folder)
```

## Modified (reverted back to their pre-WhatsApp state)

| File | What changed |
|---|---|
| `prisma/schema.prisma` | Removed `whatsappNumber`, `whatsappOptIn` from `User` |
| `.env.example` | Removed all `TWILIO_*` variables |
| `package.json` | Removed the `twilio` dependency |
| `src/types/index.ts` | Removed WhatsApp fields from `SubscriptionStatus` |
| `src/hooks/use-premium.ts` | Removed `useSaveWhatsappNumber`, `useOptOutWhatsapp` |
| `src/components/premium/premium-page-client.tsx` | Removed the WhatsApp opt-in section and its imports |
| `src/app/api/trade-setups/route.ts` | Removed the notify-on-create call |
| `src/app/api/trade-setups/[id]/route.ts` | Removed the notify-on-transition-to-Upcoming call |
| `src/app/api/subscription/status/route.ts` | Removed WhatsApp fields from the response |

## What's unchanged

The "first 3 free" Upcoming preview (from the previous update) is untouched —
that wasn't part of this removal. Non-premium users still see the 3 most
recent Upcoming setups with a Subscribe teaser below; Premium/admin still
see everything.

The "WhatsApp update on every new trade setup added" line on the Premium
page and Trade Setups teaser card is left as-is — that's the original
marketing copy matching your sketch, not the removed backend feature. Say
the word if you'd like that text changed too.

## Setup steps

```bash
npm install          # drops the twilio package from node_modules
npm run db:migrate    # drops whatsappNumber / whatsappOptIn from users
```

If you'd added real Twilio credentials to Vercel's environment variables,
you can remove those too (optional — unused vars don't cause any harm, but
no reason to keep them around).
