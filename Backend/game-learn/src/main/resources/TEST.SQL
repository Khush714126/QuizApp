ALTER TABLE questions ALTER COLUMN difficulty DROP NOT NULL;


ALTER TABLE questions ALTER COLUMN question TYPE TEXT;
ALTER TABLE questions ALTER COLUMN answer TYPE TEXT;
ALTER TABLE question_options ALTER COLUMN option_value TYPE TEXT;


DROP TABLE user_profile;
DROP TABLE users;
DROP TABLE question_options;
DROP TABLE questions;

