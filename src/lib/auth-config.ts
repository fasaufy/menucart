// Sign-in is optional: the app is fully usable as a guest. Clerk switches on
// when its publishable key is configured (.env.local / Vercel env).
// Plain module (not "use client") so server components can read it too.
//
// Public launch (Dec 2026) is guest-only: Clerk has no production instance
// yet (it needs our own domain). Everything stays on the phone; no sync. Set
// SIGN_IN_ON to true (with production keys) to bring accounts back, and
// update the privacy page first.
const SIGN_IN_ON = false;

export const AUTH_ENABLED = SIGN_IN_ON && !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
