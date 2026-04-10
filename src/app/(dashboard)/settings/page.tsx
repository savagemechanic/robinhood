import { getTagCategories } from "@/actions/tags";
import { TagManager } from "@/components/tags/tag-manager";

export default async function Page() {
  const categories = await getTagCategories();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your trading journal configuration.
        </p>
      </div>

      <TagManager initialCategories={categories} />
    </div>
  );
}
