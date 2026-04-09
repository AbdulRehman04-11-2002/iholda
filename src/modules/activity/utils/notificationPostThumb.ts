import { getImageLink } from '../../moments/helpers/imageHelpers';

const VIDEO_EXT = /\.(mp4|mov|m4v|webm)(\?|$)/i;

const resolveToDisplayUri = (raw: unknown): string => {
  if (raw == null) return '';
  const s =
    typeof raw === 'string'
      ? raw.trim()
      : String((raw as { mediaId?: string; uri?: string; url?: string }).mediaId ?? '').trim() ||
        String((raw as { uri?: string }).uri ?? '').trim() ||
        String((raw as { url?: string }).url ?? '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return getImageLink(s);
};

/**
 * Right-rail thumbnail for activity rows: first post media is image → that image; video → `post.thumbnail`.
 */
export function getNotificationPostThumbnailUri(post: any): string {
  if (!post || !Array.isArray(post.media) || post.media.length === 0) return '';

  const first = post.media[0];
  const type = String(first?.mediaType ?? '').toLowerCase();
  const mediaIdStr = String(first?.mediaId ?? '');
  const isVideo =
    type.includes('video') || type.includes('mp4') || VIDEO_EXT.test(mediaIdStr);

  if (isVideo) {
    const thumb = post.thumbnail;
    if (typeof thumb === 'string') return resolveToDisplayUri(thumb);
    if (thumb && typeof thumb === 'object') {
      return resolveToDisplayUri(
        (thumb as { mediaId?: string; uri?: string; url?: string }).mediaId ??
          (thumb as { uri?: string }).uri ??
          (thumb as { url?: string }).url
      );
    }
    return '';
  }

  return resolveToDisplayUri(first?.mediaId);
}
