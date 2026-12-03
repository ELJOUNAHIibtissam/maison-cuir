type UnsplashOptions = {
  /** Output width requested from the source (Next.js resizes further). */
  w?: number;
  /** Output height — when set, the image is cropped to w×h. */
  h?: number;
  /** Focal point (0–1) used for crops and detail zooms. */
  x?: number;
  y?: number;
  /** Zoom factor around the focal point (1 = none). Great for detail shots. */
  zoom?: number;
};

/**
 * Builds an Unsplash CDN URL for a photo id, optionally cropped around a
 * focal point. Used to create detail views from a single source photo.
 */
export function unsplash(id: string, { w = 1600, h, x = 0.5, y = 0.5, zoom = 1 }: UnsplashOptions = {}) {
  const params = new URLSearchParams({ auto: "format", fit: "crop", w: String(w), q: "80" });
  if (h) params.set("h", String(h));
  if (h || zoom !== 1) {
    params.set("crop", "focalpoint");
    params.set("fp-x", String(x));
    params.set("fp-y", String(y));
    params.set("fp-z", String(zoom));
  }
  return `https://images.unsplash.com/photo-${id}?${params.toString()}`;
}

/** Curated editorial imagery reused across the site. */
export const editorial = {
  hero: unsplash("1533867617858-e7b97e060509", { w: 2400 }),
  workshop: unsplash("1614252235316-8c857d38b5f4", { w: 1400, h: 1750, x: 0.45, y: 0.5 }),
  duffel: unsplash("1531938716357-224c16b5ace3", { w: 1600 }),
  messenger: unsplash("1473188588951-666fce8e7c68", { w: 1800 }),
  jacketsWall: unsplash("1559551409-dadc959f76b8", { w: 1800 }),
  satchel: unsplash("1612902456551-333ac5afa26e", { w: 1400 }),
  boots: unsplash("1608256246200-53e635b5b65f", { w: 1400 }),
  wallet: unsplash("1606503825008-909a67e63c3d", { w: 1400 }),
  jacketMan: unsplash("1520975954732-35dd22299614", { w: 1400 }),
  suede: unsplash("1617114919297-3c8ddb01f599", { w: 1400 }),
  belt: unsplash("1624222247344-550fb60583dc", { w: 1400 }),
  woven: unsplash("1598532163257-ae3c6b2524b6", { w: 1400, h: 1500, x: 0.5, y: 0.55, zoom: 1.25 }),
  bootsStreet: unsplash("1638247025967-b4e38f787b76", { w: 1400 }),
  bootsLacing: unsplash("1520639888713-7851133b1ed0", { w: 1400 }),
} as const;
