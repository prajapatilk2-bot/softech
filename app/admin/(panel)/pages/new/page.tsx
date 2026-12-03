import { PageTitle } from "@/components/admin/PageTitle";
import { PageEditor } from "@/components/admin/PageEditor";

export const metadata = { title: "New Page" };

export default function NewPagePage() {
  return (
    <>
      <PageTitle title="New Page" description="Create a new page with rich content, images, and navigation settings." />
      <PageEditor page={null} />
    </>
  );
}
