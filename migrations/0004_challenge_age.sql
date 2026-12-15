ALTER TABLE pet_boards ADD COLUMN age_value REAL;
ALTER TABLE pet_boards ADD COLUMN age_unit TEXT CHECK (age_unit IN ('weeks', 'months', 'years'));
