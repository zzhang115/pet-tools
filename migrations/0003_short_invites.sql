ALTER TABLE pet_boards ADD COLUMN share_code TEXT;
CREATE UNIQUE INDEX pet_boards_share_code ON pet_boards (share_code);
