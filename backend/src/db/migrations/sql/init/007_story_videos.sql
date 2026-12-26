ALTER TABLE stories ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS video_title text;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS video_source_url text;

UPDATE stories SET
  youtube_video_id='ivw9Rh_L1n8',
  video_url='https://www.youtube.com/watch?v=ivw9Rh_L1n8',
  video_title='F-Squared Podcast: Tarek Mouganie on building a bank in Ghana',
  video_source_url='https://frontierfintech.substack.com/p/f-squared-podcast-13-my-mom-told'
WHERE slug='affinity-africa-branchless-bank';

UPDATE stories SET
  youtube_video_id='R8YhcV0K4TQ',
  video_url='https://www.youtube.com/watch?v=R8YhcV0K4TQ',
  video_title='Navigating turbulence: Desmond Koney on fundraising in African markets',
  video_source_url='https://gftn.co/video/navigating-turbulence-fundraising-in-african-markets'
WHERE slug='complete-farmer-pineapple-farm-marketplace';

UPDATE stories SET
  youtube_video_id='JD4l2ycm6II',
  video_url='https://www.youtube.com/watch?v=JD4l2ycm6II',
  video_title='Zaacoal founder conversation with Sulley Amin Abubakar',
  video_source_url='https://www.youtube.com/watch?v=JD4l2ycm6II'
WHERE slug='zaacoal-coconut-waste-charcoal';

UPDATE stories SET
  youtube_video_id='xj38eN5DRl4',
  video_url='https://www.youtube.com/watch?v=xj38eN5DRl4',
  video_title='Relu Interactives founder conversation with Caleb Mantey',
  video_source_url='https://www.youtube.com/watch?v=xj38eN5DRl4'
WHERE slug='relu-interactives-virtual-oil-rig';

UPDATE stories SET
  youtube_video_id='TquGYRF5UEQ',
  video_url='https://www.youtube.com/watch?v=TquGYRF5UEQ',
  video_title='Renmo founder conversation with Patrick Pierson-Prah',
  video_source_url='https://www.youtube.com/watch?v=TquGYRF5UEQ'
WHERE slug='renmo-monthly-rent-ghana';
