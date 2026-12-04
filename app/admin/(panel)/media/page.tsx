import { PageTitle } from "@/components/admin/PageTitle";
import { MediaManager } from "@/components/admin/MediaManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Media" };

export default function MediaPage() {
  return (
    <>
      <PageTitle title="Media" description="Images stored in Supabase Storage. PNG, JPG, WebP, GIF or ICO, max 5MB." />
      <MediaManager />
    </>
  );
}
