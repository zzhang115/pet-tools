ALTER TABLE pet_boards ADD COLUMN card_theme TEXT;
ALTER TABLE pet_boards ADD COLUMN card_photo TEXT;
ALTER TABLE pet_boards ADD COLUMN photo_version INTEGER NOT NULL DEFAULT 0;
