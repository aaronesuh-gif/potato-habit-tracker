-- Run once in the Supabase SQL editor to enable due-date tasks on an existing database.
alter table tasks add column if not exists due_date date;
