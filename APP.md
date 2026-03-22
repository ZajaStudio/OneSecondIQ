# 1 SECOND IQ

**Purpose**: Fast-paced brain game where users answer tricky questions within 1 second

**Type**: app

**Status**: active

## What It Does

- Presents 10 shuffled questions per round from a 30-question bank
- 1-second countdown timer per question (60fps smooth bar + live decimals)
- Wrong answer OR timeout → game over immediately
- Shows score, accuracy %, and a rating emoji on the result screen
- Fully client-side — no backend, no login needed

## Screens

- **Home**: Big logo, tagline, START button
- **Game**: Timer bar, countdown decimal, question, 4 answer buttons (2×2 grid)
- **Result**: Score, accuracy, emoji rating, TRY AGAIN button

## Design

- Black background, yellow accent (#facc15), minimal typography
- Mobile-first layout optimized for one-handed play
- No tap highlight, no text selection, no scroll bounce

## No Backend / No Database

Pure frontend React game. No Prisma models needed.
