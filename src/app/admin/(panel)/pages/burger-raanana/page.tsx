import { AdminCard } from "@/components/features/admin/admin-card";
import { AdminHomeSiteImagesEditor } from "@/components/features/admin/admin-home-site-images-editor";
import { buildAdminPickableImages } from "@/lib/admin/pickable-site-images";
import { getCachedSiteImagesMap } from "@/lib/cache/cached-data";
import { getGalleryAdminData } from "@/server/actions/gallery.actions";
import { getBurgerRaananaSiteImagesAdminData } from "@/server/actions/site-image-overrides.actions";
import { listMenuItems } from "@/services/menu.service";
import type { SiteImagesMap } from "@/types/site-images";

export default async function AdminBurgerRaananaPage() {
  const [imageGroups, siteImagesMap, menuItems, galleryImages] = await Promise.all([
    getBurgerRaananaSiteImagesAdminData(),
    getCachedSiteImagesMap().catch(() => ({} as SiteImagesMap)),
    listMenuItems(),
    getGalleryAdminData()
  ]);
  const pickableImages = buildAdminPickableImages(siteImagesMap, menuItems, galleryImages);

  return (
    <AdminCard
      title="המבורגר רעננה - תמונות"
      description="החלפת תמונת הרקע של העמוד /burger-raanana. השינויים מוצגים מיד בעמוד."
    >
      <AdminHomeSiteImagesEditor initialGroups={imageGroups} pickableImages={pickableImages} />
    </AdminCard>
  );
}
