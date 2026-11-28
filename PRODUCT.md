# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person: the app's owner, training in a gym. The moment that matters most is during a session, on a phone, between two sets: little time, one hand, attention elsewhere.

## Product Purpose

A personal workout planner and tracker with AI coaching. It proposes or lets the user build a session, records each set, and shows which muscles were trained and how lifts progress. Success: the user wants to open it every day and can log a set with very little effort.

## Operating Context

- Installed to the phone home screen as a PWA, deployed on Vercel, used in the gym.
- Flows: log in, set up profile, dashboard, build or generate a session, run it set by set (including a feeling check and an optional bonus exercise), review it, browse exercises, history and per-exercise progress, settings.
- Single profile, protected by one password.

## Capabilities and Constraints

- Next.js, Tailwind, shadcn/Radix components, Neon Postgres, Recharts. Installable PWA.
- AI suggestions run on Groq's free plan; the whole proof of concept must cost nothing to run.
- A new session starts by asking how much time is available; the AI plan fits that duration.
- The AI plan adapts to what was actually achieved in earlier sessions, the mid-session feeling and a free-text debrief written after a session.
- Removing an exercise from a plan offers two replacements to choose from.
- Rest depends on the reps just done (90, 60 or 45 seconds) and is 90 seconds between exercises. During rest, general knowledge fiches (30 to 45 seconds of reading) are followed by questions about them, at most 4 questions per rest. Fiches are written by the AI from hand-picked French Wikipedia articles, with a link to the source; built-in fiches take over when none is available.
- Data held: profile (weight, height, age, weekly frequency target), about 30 seeded exercises (strength and mobility) with muscle groups and text instructions, sessions, sets (planned and actual reps and weight), feeling check, personal records.
- Interface language: French, including AI explanations. Common exercise names stay in English. The current code is in English.

## Brand Commitments

- Working name: Workout Planner ("Workout" on the home screen).
- Requested by the user for the redesign: more colourful, friendlier, modern, professional, something that makes them want to use it daily. Binding references supplied by the user: a dark screen with a muscle-highlighted exercise figure; a flat front and back anatomical map with muscles filled in a strong colour on black; two fitness apps built from large saturated rounded blocks, pill controls and a round play button on a dark ground.
- Muscle visuals are a 2D front and back body map. No 3D figure and no per-exercise illustrations in this redesign.

## Evidence on Hand

- Exercise library in `db/seed.ts`. Existing body map in `components/body-map.tsx`.
- No photos, no avatar, no licensed exercise imagery. The database currently has no completed session, so real history must not be assumed or fabricated in the product.

## Product Principles

1. The running session comes first: logging a set is the fastest thing in the app.
2. Always show what to do next.
3. Muscles are the shared language for planning, execution and progress.
4. Empty and first-week states must still be motivating, using only real data.
5. Free to run.
