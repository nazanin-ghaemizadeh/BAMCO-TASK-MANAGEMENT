alter table public.letters
  drop constraint letters_direction_check,
  add constraint letters_direction_check
    check (direction in ('incoming', 'outgoing', 'executive'));
