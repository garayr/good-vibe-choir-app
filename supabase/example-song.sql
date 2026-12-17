-- Example: adding one song. Copy, change the details, and run it in
-- Supabase > SQL Editor. Upload the files to the "music" bucket first,
-- into a folder named after the song id.

insert into public.songs (id, title, artist, key, sheet_music_path)
values ('example-song', 'Example Song', 'Example Artist', 'G major', 'example-song/sheet.pdf')
on conflict (id) do update
  set title = excluded.title,
      artist = excluded.artist,
      key = excluded.key,
      sheet_music_path = excluded.sheet_music_path;

delete from public.song_parts where song_id = 'example-song';
insert into public.song_parts (song_id, name, audio_path, sort_order) values
  ('example-song', 'Full mix',                'example-song/full.mp3',   1),
  ('example-song', 'High (sopranos)',         'example-song/high.mp3',   2),
  ('example-song', 'Middle (altos)',          'example-song/middle.mp3', 3),
  ('example-song', 'Low (tenors and basses)', 'example-song/low.mp3',    4);

-- Which choirs are learning it (remove the ones that aren't):
insert into public.location_songs (location_id, song_id) values
  ('brighton', 'example-song'),
  ('lewes', 'example-song'),
  ('shoreham', 'example-song'),
  ('worthing', 'example-song'),
  ('littlehampton', 'example-song'),
  ('bexhill', 'example-song')
on conflict do nothing;
