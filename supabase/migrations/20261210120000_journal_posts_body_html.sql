-- Free-form journal body: text with images anywhere (sanitized HTML).
-- Nullable; legacy posts keep rendering from body + image_url.
alter table journal_posts add column if not exists body_html text;
