# Personal Kanban

A small, private four-column Kanban board. It is intentionally limited to Backlog, Todo, Active and Completed, with quick task creation, drag-and-drop, title editing, deletion, creation timestamps and offline-first storage.

## Requirements

- Node.js 20.9 or newer
- A Supabase project

## 1. Install

```bash
npm install
```

## 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com/).
2. In **Authentication → Users**, create your own user with your email and a password. Disable public sign-ups in **Authentication → Settings**.
3. Open **SQL Editor** and run `supabase/schema.sql`.
4. Before running the SQL, replace `you@example.com` in the four RLS policies with your exact login email. This is the database-level allowlist.
5. Open **Project Settings → API** and copy the Project URL and the publishable key (or legacy anon key).

## 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
NEXT_PUBLIC_ALLOWED_EMAIL=you@example.com
```

`NEXT_PUBLIC_ALLOWED_EMAIL` must match the email you used in the SQL policies and Supabase Auth. The app intentionally has no sign-up flow. Do not put a Supabase service-role key in this app.

## 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How persistence works

- Tasks are written to IndexedDB immediately, before any network request.
- A durable IndexedDB queue records each cloud change.
- When online, queued changes are sent to Supabase and the app refreshes its cloud copy.
- When offline, task creation, title edits, status moves, and deletion continue to work locally. Pending changes are sent when the browser comes back online.
- Creation and update timestamps are stored as ISO timestamps (UTC); the browser displays them in local time.
- Deletion is a soft delete (`deleted_at`) so it can synchronize safely. Deleted tasks are hidden from the board.

The app needs a successful first sign-in to associate local tasks with your Supabase user. Use the same browser profile to retain its IndexedDB data.

## Deploy

Deploy as a standard Next.js app (for example, to Vercel). Add the same three environment variables to the hosting provider. Keep the RLS policies enabled. The app only uses the Supabase public/publishable key; database access is constrained by RLS.

## Notes

- The current build is designed for one owner and one browser profile, not multiple users or shared boards.
- If you change your allowed email, update both `NEXT_PUBLIC_ALLOWED_EMAIL` and the email literal in `supabase/schema.sql` policies.
- For production hardening, consider adding a server-side authorization check and a conflict-resolution screen if you expect to edit the same board from multiple devices while offline.
