import { AdminCard } from "@/components/features/admin/admin-card";
import { AdminShareImage } from "@/components/features/admin/admin-share-image";
import { buildAdminPickableImages } from "@/lib/admin/pickable-site-images";
import { getCachedSiteImagesMap } from "@/lib/cache/cached-data";
import { getGalleryAdminData } from "@/server/actions/gallery.actions";
import { listMenuItems } from "@/services/menu.service";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";

export default async function SharingPage() {
  const [images, menu, gallery] = await Promise.all([getCachedSiteImagesMap(), listMenuItems(), getGalleryAdminData()]);
  return <AdminCard title="תמונת שיתוף קישורים" description="בחירת תמונה לדף הבית ולעמודי התוכן הכלליים של האתר.">
    <AdminShareImage initial={images["site-share"] || DEFAULT_OG_IMAGE} images={buildAdminPickableImages(images, menu, gallery)} />
  </AdminCard>;
}
