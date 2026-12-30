CREATE TABLE IF NOT EXISTS guestbook_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname text NOT NULL CHECK (char_length(btrim(nickname)) BETWEEN 1 AND 20),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 500),
  delete_token_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE guestbook_entries
  ADD COLUMN IF NOT EXISTS delete_token_hash text;

CREATE INDEX IF NOT EXISTS guestbook_entries_created_at_idx
  ON guestbook_entries (created_at DESC, id DESC);
