# Data layer

The app is **local-first**: all data lives in the browser's IndexedDB and all
photos are stored as normalized JPEG blobs. Nothing leaves the device.

Everything the UI does goes through `DataContext.jsx`, which calls the plain
functions in `db.js`. `db.js` is the **only** module that knows about storage.

## Swapping to Supabase later

You do not need to touch any screen. Reimplement the exported functions in a new
`db.supabase.js` with the same signatures, then point `DataContext.jsx` at it.

1. Create a Supabase project. Run the SQL in `supabase/schema.sql`.
2. Create two Storage buckets: `raw-uploads` (originals) and `photos` (JPEGs).
3. Deploy the Edge Function in `supabase/functions/process-image` (decodes
   HEIC/anything, resizes to 1000px, re-encodes JPEG). At that point you can
   delete the client-side `image.js` and just upload the original file.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env`, install
   `@supabase/supabase-js`, and map:

   | local (`db.js`)        | Supabase                                             |
   | ---------------------- | ---------------------------------------------------- |
   | `items` object store   | `items` table                                        |
   | `outfits` object store | `outfits` + `outfit_items` join table                |
   | `photos` object store  | `photos` Storage bucket (`photo_id` -> `photo_url`)  |
   | `loadPhotoUrls()`      | not needed — rows already hold public `photo_url`s    |

The local build uses an `item_ids` array on each outfit; in Postgres that
becomes rows in `outfit_items` (cascade delete drops references automatically).
