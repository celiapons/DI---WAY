// Configuración pública de Supabase. Nunca usar service_role ni una secret key.
const SUPABASE_URL = "https://gjmpwferqauzuxeviook.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_2ZmnZqpuV1jyc7A7SZZN3Q_J15o5EjK";
export const archiveOnline = Boolean(SUPABASE_URL && SUPABASE_PUBLIC_KEY);
let clientPromise;
async function client() {
  if (!archiveOnline) throw new Error("The public archive is not configured.");
  if (!clientPromise) clientPromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm")
    .then(({createClient}) => createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY))
    .catch(error => { clientPromise = null; throw error; });
  return clientPromise;
}
const bucket = "diway-backgrounds";
const table = "diway_artworks";
const mediaTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm", "video/quicktime"];
export async function publishRecord(record) {
  if (!["A", "B"].includes(record.layout)) throw new Error("Only Layout A and B can be published.");
  if (record.media && (!mediaTypes.includes(record.media.type) || record.media.size > 20 * 1024 * 1024)) {
    throw new Error("Use a supported image or video up to 20 MB for public artworks.");
  }
  const db = await client();
  let {data: {session}, error} = await db.auth.getSession();
  if (error) throw error;
  if (!session) {
    const { getCaptchaToken } = await import("./turnstile.js");
    const captchaToken = await getCaptchaToken();
    const result = await db.auth.signInAnonymously({ options: { captchaToken } });
    if (result.error) throw result.error;
    session = result.data.session;
  }
  if (!session) throw new Error("Could not create a publishing session.");
  const owner = session.user.id;
  let path = null;
  try {
    if (record.media) {
      path = `${owner}/${record.id}`;
      const upload = await db.storage.from(bucket).upload(path, record.media, { contentType: record.media.type, upsert: false });
      if (upload.error) { path = null; throw upload.error; }
    }
    const result = await db.from(table).insert({
      id: record.id, owner_id: owner, title: record.title, author: record.author,
      layout: record.layout, thumbnail: record.thumbnail, project: record.project,
      design: record.design, query: record.query, repeat_from_beat: record.repeatFromBeat,
      media_path: path, media_type: record.media?.type || null
    });
    if (result.error) throw result.error;
  } catch (error) {
    if (path) await db.storage.from(bucket).remove([path]).catch(() => {});
    throw error;
  }
}
export async function listPublicArtworks() {
  const db = await client();
  const {data, error} = await db.from(table).select("id,title,author,layout,thumbnail,created_at").order("created_at", {ascending:false}).limit(100);
  if (error) throw error;
  return data.map(record => ({...record, created: Date.parse(record.created_at), online: true}));
}
export async function getPublicArtwork(id) {
  const db = await client();
  const {data, error} = await db.from(table).select("*").eq("id", id).single();
  if (error) throw error;
  let media = null;
  if (data.media_path) {
    const result = await db.storage.from(bucket).download(data.media_path);
    if (result.error) throw result.error;
    media = new Blob([result.data], {type: data.media_type});
  }
  return {...data, repeatFromBeat:data.repeat_from_beat, media};
}
// El reproductor Home solo necesita la música, no las imágenes del cartel.
export async function listPublicMusic() {
  const db = await client();
  const {data, error} = await db.from(table).select("id,title,author,created_at").order("created_at", {ascending:false}).limit(100);
  if (error) throw error;
  return data.map(record => ({...record, created: Date.parse(record.created_at), online: true}));
}

export async function getPublicMusic(id) {
  const db = await client();
  const {data, error} = await db.from(table).select("id,title,author,project,query,repeat_from_beat").eq("id", id).single();
  if (error) throw error;
  return {...data, repeatFromBeat:data.repeat_from_beat};
}