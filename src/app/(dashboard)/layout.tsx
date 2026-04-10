import { Sidebar } from "@/components/layout/sidebar";
import { GlobalFilterBar } from "@/components/layout/global-filter-bar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <GlobalFilterBar />
        <main className="flex-1 overflow-y-auto bg-background">
          <div className="container max-w-7xl mx-auto p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
