# Teen Academy Admin Dashboard

React + Vite + Tailwind CSS + Supabase dashboard for shared WhatsApp and website chats.

## Install

```bash
npm install
cp .env.example .env
npm run dev
```

Set `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Never put the service-role key in the React app.

## Supabase setup

1. Run `supabase/admin_dashboard.sql`.
2. Open Supabase Authentication > Users.
3. Create an email/password admin user.
4. Copy the user UUID.
5. Run:

```sql
insert into public.admin_users(user_id)
values ('AUTH_USER_UUID');
```

## Required table columns

`chat_messages`:
`id, channel, phone_number, session_id, user_message, bot_reply, message_type, source, created_at`

`chat_conversations`:
`phone_number, contact_name, channel, summary, latest_user_message, latest_bot_reply, status, message_count, last_message_at`

`meeting_requests`:
`id, whatsapp_phone, contact_name, student_name, student_age, contact_phone, preferred_time_text, status, created_at, updated_at`

## Build

```bash
npm run build
```

The production build is created in `dist/`.
