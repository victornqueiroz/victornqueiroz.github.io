// Supabase Edge Function: normalize an uploaded photo.
//
// Decodes HEIC/HEIF/JPEG/PNG/WebP, resizes to a 1000px long edge, re-encodes
// as JPEG ~0.75, uploads to the `photos` bucket, and returns the public URL.
//
// Deploy: supabase functions deploy process-image
// Call it from the client after uploading the original to `raw-uploads`, or
// wire a Storage trigger. This is the real server-side HEIC fix — sharp decodes
// HEIC natively, no browser limitations involved.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import sharp from 'https://esm.sh/sharp@0.33.5'

Deno.serve(async (req) => {
  try {
    const { path } = await req.json() // path of the original in `raw-uploads`
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const { data: original, error: dlErr } = await supabase.storage
      .from('raw-uploads')
      .download(path)
    if (dlErr) throw dlErr

    const input = new Uint8Array(await original.arrayBuffer())
    const output = await sharp(input)
      .rotate() // respect EXIF orientation
      .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 75 })
      .toBuffer()

    const outPath = path.replace(/\.[^.]+$/, '') + '.jpg'
    const { error: upErr } = await supabase.storage
      .from('photos')
      .upload(outPath, output, { contentType: 'image/jpeg', upsert: true })
    if (upErr) throw upErr

    const { data: pub } = supabase.storage.from('photos').getPublicUrl(outPath)
    return Response.json({ photo_url: pub.publicUrl })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 })
  }
})
