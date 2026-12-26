# SEO launch checklist — Dennis Asiedu / The Startup Lens

Goal queries: "Dennis Asiedu", "Dennis Opoku Asiedu", "Dennis Asiedu Startup Lens", "Dennis Opoku Asiedu founder". Ranking on Google or AI assistants cannot be guaranteed; this builds the entity signals that make it likely over time.

## Done in code
- `/dennis-asiedu` founder page: H1 Dennis Opoku Asiedu, alternate name Dennis Asiedu, Person JSON-LD with sameAs, founderOf, alumniOf Pentecost University.
- Organization + founder schema sitewide, canonicals, OG/Twitter, sitemap (incl. founder/stories/startups/builders/drops), robots, llms.txt, humans.txt.
- Internal links: footer, About founder section, builder profile, Dennis story bylines.
- Verified socials in footer/contact/About/builder, admin-editable under Site Content → Social links.

## When the custom domain is bought
1. Point domain to Vercel; set `NEXT_PUBLIC_APP_URL=https://<domain>` in Vercel Production+Preview; redeploy.
2. Add domain to Render `CORS_ORIGIN` and Google OAuth authorized JavaScript origins.
3. Google Search Console: add domain property, verify via DNS, submit `https://<domain>/sitemap.xml`, request indexing for `/`, `/dennis-asiedu`, `/about`, top stories.
4. Bing Webmaster Tools: import from Search Console, submit sitemap.
5. Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` if using meta verification.

## Entity consistency (do once, keep forever)
- Name everywhere: "Dennis Opoku Asiedu" full, "Dennis Asiedu" short. Title: "Founder, The Startup Lens".
- Update every social bio (Instagram/TikTok/YouTube/X/LinkedIn/Facebook/GitHub) with the domain + `/dennis-asiedu` link.
- Same photo across profiles; link socials to each other where the platform allows.
- Claim/verify Google Knowledge Panel if one appears (search your name, "Claim this knowledge panel"); keep Wikidata only if notability criteria are genuinely met — do not create promotional entries.

## Backlinks & cadence
- Event partner pages, university/alumni features, podcast guest pages, press mentions: ask for a link to `/dennis-asiedu` with anchor "Dennis Opoku Asiedu".
- Publish 2 builder interviews/month + weekly content; each story byline links the founder page.
- Repost episodes with the story URL; keep YouTube descriptions linking the matching story page.
- Monthly: Search Console queries for name variants, fix 404s, refresh top stories.
