/**
 * Gallery (events) columns everyone may read. The secret columns — password, share_token,
 * allow_all_photos_access_code, category_protection_password and qr_code_url — are readable
 * only by studio staff (through the staff_events() database function) and by server routes.
 * Selecting '*' from events in the browser fails for non-staff, so list columns explicitly.
 */
export const PUBLIC_EVENT_COLUMNS =
  'id,name,client_id,photographer_id,category_id,event_date,location,description,cover_image_url,mobile_cover_image_url,gallery_url,status,expiration_date,download_limit,allow_favorites,allow_downloads,allow_comments,allow_uploads,allow_face_scan,allow_all_photos,category_password_protection,invite_only,is_public,event_type,photoshoot_category,created_at,updated_at';
