# Architecture

```
fitcognix/
├── web/        Vite + React + TypeScript — member, trainer and admin app (the prototype)
├── server/     NestJS + Prisma (PostgreSQL) + Redis — API skeleton
├── mobile/     Flutter app — members and trainers, Android + iOS (see mobile/README.md)
├── docs/       These notes + the built web app for GitHub Pages
└── assets/     Screenshots
```

## Web app

**Routing.** `HashRouter`, so deep links work on GitHub Pages without server rewrites. Vite `base` is `/fitcognix3/`.

**State.** One store (`src/lib/store.ts`) built on `useSyncExternalStore`, persisted to `localStorage` under `fitcognix:state`. Seed data (`src/data/seed.ts`) is generated relative to today, so the demo always has a fresh-looking last ten weeks. Progress photos are kept under a separate key, compressed to ~720 px JPEG, and never leave the device.

**Data.** `src/data/` holds the reference content: 134 Indian foods with kcal/protein/carbs/fat per serving and diet type, 43 exercises with cues and common mistakes, six programmes (beginner → advanced, mapped to goals), plans in ₹ and the class timetable.

**Screens** (`src/pages/`):

| Screen | Notes |
| --- | --- |
| Onboarding | Profile, goal, PAR-Q style questionnaire (any "yes" sets `doctorFlag` and shows a consult-a-doctor note), language. Calorie target from Mifflin-St Jeor × 1.45 activity with a floor. |
| Today | Session for the day from the programme schedule, kcal/protein rings, water, streak, next class, weight trend. |
| Train | Programmes, exercise library, logger with sets/reps/kg pre-filled from last session, rest timer with beep + vibration, PRs by estimated 1RM (Epley), weekly volume. |
| Nutrition | Day log by meal, diet filters, water, 7-day intake chart, food database, 7-day plan + grocery list built from the database, AI-written plan, photo logging through a vision model. |
| Progress | Weight, BMI (Asian cut-offs), body fat by US Navy formula, lean mass, five girth measurements, private before/after photos, timeline. |
| Classes | Weekly calendar, filters, seats left, book/cancel, waitlist with automatic promotion, PT credits. |
| Membership | Digital card with QR (`FCX:<memberCode>:<validTill>`), plans, simulated Razorpay test checkout, GST invoice (CGST + SGST 9 %, SAC 999723), freeze. |
| Community | 7/30/90-day challenges, branch leaderboard, badges, streak. |
| Coach | Chat with voice in/out (Web Speech API, en-IN / hi-IN / kn-IN), plan generator, weekly analysis from logged data. |
| Live classes | `ClassSession.mode` / `ClassTemplate.mode` (studio, online, hybrid). `server/src/classes/live.ts`: HMAC room names (`LIVE_SECRET`), class window (−15 min to end +15), Jitsi join URL (members muted, recording/streaming/transcription off), access rule (booked → participant; class trainer or branch ADMIN/OWNER → host). Window + URL builder mirrored in `web/src/lib/live.ts` and `mobile/lib/domain/live.dart`. Provider switch: `LIVE_DOMAIN` (default meet.jit.si, or self-hosted Jitsi). |
| Form check | MediaPipe Pose Landmarker (lite) loaded from CDN; squat and push-up rep counting from joint angles with cues. Runs fully on device. |
| Insights | Progress intelligence from `src/lib/insights.ts` (pure, mirrored on the server): 8-week series, consistency score (training 50 % · nutrition 30 % · hydration 20 %), acute:chronic training load, readiness from a daily check-in (sleep, soreness, energy, stress) plus load, protein and water, recovery tips, automatic difficulty advice, weekly sets per muscle, least-squares weight trend judged per goal. The AI progress report is written from these numbers only and stays pending trainer review; PDF via print. |
| Form check | `src/lib/formEngine.ts` (9 exercise specs: metric + low/high thresholds, per-frame and per-rep faults, plank hold) mirrored in `mobile/lib/domain/form_engine.dart`; `pages/FormCheck.tsx` (MediaPipe Pose Landmarker, x scaled by aspect) and `features/formcheck` (ML Kit). Sessions → `state.formSessions` / `POST /api/form-sessions`; trainer desk lists them. |
| Wearables | `src/lib/wearables.ts` (Apple Health export.xml stream parser, CSV import, sample data, merge/clean rules) + `components/Devices.tsx` on Insights; consent switch also in Settings. Engine `wearableSummary()` feeds readiness (device sleep, resting-HR vs 28-day baseline). |
| Plan library | `src/data/library.ts` — trainer-approved templates (kind, goals, level, diet, kcal, days/week, tags). Assigning creates an approved plan for the member; trainers can approve an AI draft straight into the library; edit and archive. |
| Trainer desk | Members, assign programme and targets, AI plans awaiting review, safety-flagged questions, session log. |
| Admin | KPIs, revenue vs expenses (monthly / yearly), check-ins, peak hours, class occupancy, trainer performance, retention, inactive and expiring members, dues, CSV / Excel export, branch selector. |
| AI providers | See [AI-PROVIDERS.md](AI-PROVIDERS.md). |

**i18n.** `src/lib/i18n.ts` — English, Hindi and Kannada dictionaries for navigation, dashboard, onboarding, health questionnaire and coach strings. The AI coach answers in the selected language; the safety note follows the script the member typed in.

## AI gateway

```
web/src/ai/
├── providers.ts   registry: endpoint, models, vision models, key needed, browser-callable
├── config.ts      per-provider key/model/enabled/status, order, routing, import/export
├── router.ts      failover loop, error classification, cool-downs, call log
├── safety.ts      system prompt, red-flag detector, localised safety notes
└── coach.ts       member context, prompts, weekly stats, offline fallback
```

The server mirrors it in `server/src/ai/` with keys from env and cool-downs in Redis, so several API instances share provider health.

## Server

NestJS modules: `auth` (phone OTP → JWT; roles member / trainer / admin / owner), `branches`, `members`, `trainers`, `classes` (serializable transactions for booking and waitlist promotion), `payments` (Razorpay order creation, checkout and webhook HMAC verification, GST split, invoice numbering per branch and financial year, freeze), `attendance` (QR check-in with duplicate guard), `workouts`, `nutrition`, `progress` (Navy body fat on save), `ai`, `insights` (progress intelligence bundle, overload targets per programme day, daily readiness check-ins, AI progress reports saved as `AiPlan` kind `report`), `form-sessions` (`FormSession`: exercise + fault ids validated against the engine, summaries only, members write, staff read via assertCanAccessMember), `wearables` (`WearableDaily`, unique member+date+source: `POST /wearables/sync` needs the latest HEALTH_DATA consent granted, ≤90 days, range-checked; `GET /wearables`; `DELETE /wearables`; withdrawing HEALTH_DATA consent deletes all rows; insights read the last 28 days), `library` (`PlanTemplate`: browse/filter, create, edit, archive, promote an approved AI plan, assign — creates an APPROVED `AiPlan`, activates the meal plan for diet templates and notifies the member; templates under 1,200 kcal or naming medicines are rejected).

A global JWT guard protects everything except routes marked `@Public()`; a roles guard ranks member < trainer < admin < owner. Admin and owner queries can span branches; everyone else is pinned to their `branchId`.

`prisma/schema.prisma` carries `branchId` on every operational table (members, plans, memberships, payments, classes, attendance, expenses) so a new branch is a row, not a deployment. Money is stored in paise.

Redis holds OTP hashes, OTP rate limits and AI cool-downs. Without `REDIS_URL` the API falls back to an in-memory store for local development.

## Production notes

- Keys move from browser storage to `server/.env` (or a secrets manager); the web app uses only the "FitCognix server" provider.
- Set `AI_GATEWAY_PUBLIC=false` so the gateway requires a member token.
- Razorpay: create orders on the server, verify the checkout signature, and treat the `payment.captured` webhook as the source of truth.
- SMS OTP needs a DLT-registered template with an Indian SMS provider (MSG91, Gupshup, Twilio India).
- Progress photos go to private object storage with signed URLs.
