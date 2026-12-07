-- Team mailbox (support@ascelstack.com and any other address added later).
-- Incoming mail arrives through Cloudflare Email Routing -> the website Worker's email handler.
-- Outgoing mail is sent through Resend by the website server. Both are stored here for the admin inbox.
-- Safe to run more than once.

create table if not exists web.mail_messages (
  id              uuid primary key default gen_random_uuid(),
  mailbox         text not null,                                  -- our address, e.g. support@ascelstack.com
  folder          text not null default 'inbox'
                  check (folder in ('inbox', 'sent', 'archive', 'trash', 'spam')),
  direction       text not null check (direction in ('in', 'out')),
  message_id      text,                                           -- RFC 5322 Message-ID, with angle brackets
  in_reply_to     text,
  refs            text[] not null default '{}',
  thread_id       text not null,                                  -- Message-ID of the first message in the conversation
  from_address    text not null,
  from_name       text,
  to_addresses    jsonb not null default '[]'::jsonb,             -- [{ "address": "...", "name": "..." }]
  cc_addresses    jsonb not null default '[]'::jsonb,
  reply_to        text,
  subject         text not null default '',
  snippet         text not null default '',
  body_text       text,
  body_html       text,
  has_attachments boolean not null default false,
  is_read         boolean not null default false,
  is_starred      boolean not null default false,
  status          text not null default 'received'
                  check (status in ('received', 'sending', 'sent', 'failed')),
  provider_id     text,                                           -- Resend email id for sent mail
  error           text,
  sent_by         text,                                           -- admin email that sent it
  size_bytes      integer,
  received_at     timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create unique index if not exists mail_messages_mailbox_msgid_uq on web.mail_messages (mailbox, message_id) where message_id is not null;
create index if not exists mail_messages_list_idx on web.mail_messages (mailbox, folder, received_at desc);
create index if not exists mail_messages_thread_idx on web.mail_messages (thread_id);
create index if not exists mail_messages_unread_idx on web.mail_messages (mailbox) where is_read = false and folder = 'inbox';

create table if not exists web.mail_attachments (
  id            uuid primary key default gen_random_uuid(),
  message_id    uuid not null references web.mail_messages(id) on delete cascade,
  filename      text not null,
  content_type  text not null default 'application/octet-stream',
  size_bytes    integer not null,
  content_id    text,                                             -- for inline images (cid:)
  is_inline     boolean not null default false,
  data          bytea not null,
  created_at    timestamptz not null default now()
);
create index if not exists mail_attachments_message_idx on web.mail_attachments (message_id);

grant select, insert, update, delete on web.mail_messages, web.mail_attachments to ascel_web;

alter table web.mail_messages enable row level security;
alter table web.mail_attachments enable row level security;
drop policy if exists ascel_web_all on web.mail_messages;
create policy ascel_web_all on web.mail_messages for all to ascel_web using (true) with check (true);
drop policy if exists ascel_web_all on web.mail_attachments;
create policy ascel_web_all on web.mail_attachments for all to ascel_web using (true) with check (true);
