import Link from "next/link";
import { Inbox, MailWarning, Package, Plus, Settings, Wrench, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { PageTitle } from "@/components/admin/PageTitle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnquiryStatusBadge } from "@/components/admin/EnquiryStatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const head = { count: "exact", head: true } as const;

  const [total, unread, services, products, recent] = await Promise.all([
    supabase.from("enquiries").select("id", head),
    supabase.from("enquiries").select("id", head).eq("status", "new"),
    supabase.from("services").select("id", head),
    supabase.from("products").select("id", head),
    supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(5),
  ]);

  const stats = [
    { label: "Total Enquiries", value: total.count ?? 0, icon: Inbox, tint: "text-primary bg-primary/15" },
    { label: "New (Unread)", value: unread.count ?? 0, icon: MailWarning, tint: "text-accent bg-accent/15" },
    { label: "Total Services", value: services.count ?? 0, icon: Wrench, tint: "text-success bg-success/15" },
    { label: "Total Products", value: products.count ?? 0, icon: Package, tint: "text-amber-400 bg-amber-400/15" },
  ];

  return (
    <>
      <PageTitle title="Dashboard" description="Overview of your website." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tint }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{label}</p>
              <span className={`flex size-9 items-center justify-center rounded-lg ${tint}`}><Icon className="size-[18px]" /></span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild size="sm"><Link href="/admin/services"><Plus /> Add service</Link></Button>
        <Button asChild size="sm" variant="outline"><Link href="/admin/products"><Plus /> Add product</Link></Button>
        <Button asChild size="sm" variant="outline"><Link href="/admin/enquiries"><Inbox /> View enquiries</Link></Button>
        <Button asChild size="sm" variant="outline"><Link href="/admin/settings"><Settings /> Site settings</Link></Button>
        <Button asChild size="sm" variant="ghost"><a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink /> View site</a></Button>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent enquiries</CardTitle>
          <Button asChild variant="ghost" size="sm"><Link href="/admin/enquiries">View all</Link></Button>
        </CardHeader>
        <CardContent className="px-0 sm:px-0">
          {recent.data?.length ? (
            <Table>
              <TableHeader>
                <TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Subject</TableHead><TableHead>Date</TableHead><TableHead>Status</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {recent.data.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="font-medium">{e.name}</TableCell>
                    <TableCell className="text-muted">{e.email}</TableCell>
                    <TableCell className="max-w-[14rem] truncate text-muted">{e.subject || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted">{formatDate(e.created_at)}</TableCell>
                    <TableCell><EnquiryStatusBadge status={e.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="px-6 pb-6 text-sm text-muted">No enquiries yet.</p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
