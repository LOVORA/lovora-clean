alter table public.feedback_reports
  alter column user_id drop not null;

alter table public.feedback_reports
  add column if not exists report_kind text not null default 'feedback'
    check (report_kind in ('feedback', 'support')),
  add column if not exists subject text null,
  add column if not exists reporter_email text null;
