-- Dennis instructed on 2026-12-27 that his title is Founder & CEO of
-- The Startup Lens everywhere. Idempotent and guarded to the old title
-- values only, so a future deliberate admin edit is not overwritten.

UPDATE builders
SET display_name = 'Dennis Opoku Asiedu',
    role = 'Founder & CEO, The Startup Lens',
    updated_at = now()
WHERE username = 'dennis-asiedu'
  AND role IN ('Founder & Builder', 'Founder, The Startup Lens', 'Founder');

UPDATE stories
SET author = jsonb_set(
      jsonb_set(author, '{name}', '"Dennis Opoku Asiedu"'::jsonb),
      '{role}', '"Founder & CEO, The Startup Lens"'::jsonb
    ),
    updated_at = now()
WHERE author->>'name' IN ('Dennis Asiedu Opoku', 'Dennis Opoku Asiedu')
  AND author->>'role' IN ('Founder, The Startup Lens', 'Founder');
