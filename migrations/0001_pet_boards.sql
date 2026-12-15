CREATE TABLE pet_boards (
  id TEXT PRIMARY KEY,
  owner_hash TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('birthday', 'weight')),
  pet_name TEXT NOT NULL,
  species TEXT CHECK (species IN ('dog', 'cat', 'other')),
  occasion TEXT CHECK (occasion IN ('birthday', 'gotcha')),
  occasion_date TEXT,
  time_zone TEXT,
  unit TEXT CHECK (unit IN ('lb', 'kg')),
  breed TEXT,
  age_weeks INTEGER,
  current_weight INTEGER,
  actual_weight INTEGER
);

CREATE TABLE pet_board_entries (
  id INTEGER PRIMARY KEY,
  board_id TEXT NOT NULL REFERENCES pet_boards(id) ON DELETE CASCADE,
  guest_key TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  message TEXT,
  guess_weight INTEGER,
  UNIQUE (board_id, guest_key)
);
