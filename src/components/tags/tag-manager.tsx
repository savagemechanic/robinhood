"use client";

import * as React from "react";
import {
  PlusIcon,
  PencilIcon,
  Trash2Icon,
  ChevronRightIcon,
  TagIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TagBadge } from "./tag-badge";
import {
  createTagCategory,
  updateTagCategory,
  deleteTagCategory,
  createTag,
  updateTag,
  deleteTag,
} from "@/actions/tags";
import { tagCategoryTypes } from "@/validations/tag";

// ─── Types ──────────────────────────────────────────────────────

interface Tag {
  id: string;
  name: string;
  color: string | null;
  categoryId: string;
}

interface TagCategory {
  id: string;
  name: string;
  type: string;
  color: string;
  tags: Tag[];
}

interface TagManagerProps {
  initialCategories: TagCategory[];
}

const DEFAULT_CATEGORY_COLORS: Record<string, string> = {
  setup: "#3b82f6",
  mistake: "#ef4444",
  condition: "#f59e0b",
  mental_state: "#8b5cf6",
  lifestyle: "#10b981",
  custom: "#6b7280",
};

const TYPE_LABELS: Record<string, string> = {
  setup: "Setup",
  mistake: "Mistake",
  condition: "Condition",
  mental_state: "Mental State",
  lifestyle: "Lifestyle",
  custom: "Custom",
};

// ─── Main Component ─────────────────────────────────────────────

export function TagManager({ initialCategories }: TagManagerProps) {
  const [categories, setCategories] =
    React.useState<TagCategory[]>(initialCategories);
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(new Set());

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Optimistic update helpers
  function addCategory(cat: TagCategory) {
    setCategories((prev) => [...prev, cat].sort((a, b) => a.name.localeCompare(b.name)));
  }

  function replaceCategory(id: string, updates: Partial<TagCategory>) {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }

  function removeCategory(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  function addTagToCategory(categoryId: string, tag: Tag) {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId ? { ...c, tags: [...c.tags, tag] } : c
      )
    );
  }

  function replaceTag(tagId: string, updates: Partial<Tag>) {
    setCategories((prev) =>
      prev.map((c) => ({
        ...c,
        tags: c.tags.map((t) => (t.id === tagId ? { ...t, ...updates } : t)),
      }))
    );
  }

  function removeTag(tagId: string) {
    setCategories((prev) =>
      prev.map((c) => ({
        ...c,
        tags: c.tags.filter((t) => t.id !== tagId),
      }))
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Tags</h3>
          <p className="text-sm text-muted-foreground">
            Organize your trades with categories and tags.
          </p>
        </div>
        <CategoryDialog onCreated={addCategory} />
      </div>

      {categories.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <TagIcon className="mx-auto size-8 text-muted-foreground/50" />
          <p className="mt-2 text-sm text-muted-foreground">
            No tag categories yet. Create one to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {categories.map((category) => {
            const isExpanded = expandedIds.has(category.id);
            return (
              <div
                key={category.id}
                className="rounded-lg border bg-card"
              >
                {/* Category header */}
                <div className="flex items-center gap-2 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => toggleExpand(category.id)}
                    className="flex items-center gap-2 flex-1 text-left text-sm font-medium"
                  >
                    <ChevronRightIcon
                      className={`size-4 text-muted-foreground transition-transform ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                    />
                    <span
                      className="size-3 rounded-full shrink-0"
                      style={{ backgroundColor: category.color }}
                    />
                    <span>{category.name}</span>
                    <span className="text-xs text-muted-foreground font-normal">
                      {TYPE_LABELS[category.type] ?? category.type}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      ({category.tags.length})
                    </span>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <TagDialog
                      categoryId={category.id}
                      onCreated={(tag) => addTagToCategory(category.id, tag)}
                    />
                    <CategoryDialog
                      category={category}
                      onUpdated={(updates) =>
                        replaceCategory(category.id, updates)
                      }
                    />
                    <DeleteConfirmDialog
                      title="Delete Category"
                      description={`This will permanently delete "${category.name}" and all its ${category.tags.length} tag(s). Trade associations will be removed.`}
                      onConfirm={async () => {
                        await deleteTagCategory(category.id);
                        removeCategory(category.id);
                      }}
                    />
                  </div>
                </div>

                {/* Tags list */}
                {isExpanded && (
                  <div className="border-t px-3 py-2 space-y-1">
                    {category.tags.length === 0 ? (
                      <p className="text-xs text-muted-foreground py-1 pl-6">
                        No tags in this category.
                      </p>
                    ) : (
                      category.tags.map((tag) => (
                        <div
                          key={tag.id}
                          className="flex items-center gap-2 py-1 pl-6"
                        >
                          <TagBadge
                            name={tag.name}
                            color={tag.color}
                            categoryColor={category.color}
                          />
                          <div className="flex items-center gap-0.5 ml-auto shrink-0">
                            <TagDialog
                              categoryId={category.id}
                              tag={tag}
                              onUpdated={(updates) =>
                                replaceTag(tag.id, updates)
                              }
                            />
                            <DeleteConfirmDialog
                              title="Delete Tag"
                              description={`This will permanently delete "${tag.name}". It will be removed from all trades.`}
                              onConfirm={async () => {
                                await deleteTag(tag.id);
                                removeTag(tag.id);
                              }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Category Create/Edit Dialog ────────────────────────────────

function CategoryDialog({
  category,
  onCreated,
  onUpdated,
}: {
  category?: TagCategory;
  onCreated?: (cat: TagCategory) => void;
  onUpdated?: (updates: Partial<TagCategory>) => void;
}) {
  const isEdit = !!category;
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const [name, setName] = React.useState(category?.name ?? "");
  const [type, setType] = React.useState(category?.type ?? "custom");
  const [color, setColor] = React.useState(
    category?.color ?? DEFAULT_CATEGORY_COLORS.custom
  );

  // Reset form on open
  React.useEffect(() => {
    if (open) {
      setName(category?.name ?? "");
      setType(category?.type ?? "custom");
      setColor(category?.color ?? DEFAULT_CATEGORY_COLORS.custom);
    }
  }, [open, category]);

  // Auto-set color when type changes (only for new categories)
  React.useEffect(() => {
    if (!isEdit && DEFAULT_CATEGORY_COLORS[type]) {
      setColor(DEFAULT_CATEGORY_COLORS[type]);
    }
  }, [type, isEdit]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);

    try {
      const formData = new FormData();
      formData.set("name", name);
      formData.set("type", type);
      formData.set("color", color);

      if (isEdit && category) {
        const updated = await updateTagCategory(category.id, formData);
        onUpdated?.({
          name: updated.name,
          type: updated.type,
          color: updated.color,
        });
      } else {
        const created = await createTagCategory(formData);
        onCreated?.({ ...created, tags: [] });
      }
      setOpen(false);
    } catch (err: any) {
      alert(err.message ?? "Failed to save category");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEdit ? (
            <Button variant="ghost" size="icon-xs" />
          ) : (
            <Button variant="outline" size="sm" />
          )
        }
      >
        {isEdit ? (
          <PencilIcon className="size-3" />
        ) : (
          <>
            <PlusIcon className="size-3.5" data-icon="inline-start" />
            Add Category
          </>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEdit ? "Edit Category" : "New Category"}
            </DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update the category name, type, or color."
                : "Create a new tag category to organize your tags."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Breakout Patterns"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-type">Type</Label>
              <Select value={type} onValueChange={(v) => v && setType(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tagCategoryTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {TYPE_LABELS[t] ?? t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-color">Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="cat-color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="size-8 rounded border border-input cursor-pointer"
                />
                <Input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="#3b82f6"
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button type="submit" disabled={pending || !name.trim()}>
              {pending
                ? isEdit
                  ? "Saving..."
                  : "Creating..."
                : isEdit
                  ? "Save Changes"
                  : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Tag Create/Edit Dialog ─────────────────────────────────────

function TagDialog({
  categoryId,
  tag,
  onCreated,
  onUpdated,
}: {
  categoryId: string;
  tag?: Tag;
  onCreated?: (tag: Tag) => void;
  onUpdated?: (updates: Partial<Tag>) => void;
}) {
  const isEdit = !!tag;
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const [name, setName] = React.useState(tag?.name ?? "");
  const [color, setColor] = React.useState(tag?.color ?? "");

  React.useEffect(() => {
    if (open) {
      setName(tag?.name ?? "");
      setColor(tag?.color ?? "");
    }
  }, [open, tag]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);

    try {
      const formData = new FormData();
      formData.set("name", name);

      if (isEdit && tag) {
        if (color) formData.set("color", color);
        const updated = await updateTag(tag.id, formData);
        onUpdated?.({ name: updated.name, color: updated.color });
      } else {
        formData.set("categoryId", categoryId);
        if (color) formData.set("color", color);
        const created = await createTag(formData);
        onCreated?.(created);
      }
      setOpen(false);
    } catch (err: any) {
      alert(err.message ?? "Failed to save tag");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEdit ? (
            <Button variant="ghost" size="icon-xs" />
          ) : (
            <Button variant="ghost" size="icon-xs" />
          )
        }
      >
        {isEdit ? (
          <PencilIcon className="size-3" />
        ) : (
          <PlusIcon className="size-3.5" />
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Tag" : "New Tag"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update the tag name or color."
                : "Add a new tag to this category."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="tag-name">Name</Label>
              <Input
                id="tag-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Gap & Go"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tag-color">
                Color{" "}
                <span className="text-muted-foreground font-normal">
                  (optional, inherits from category)
                </span>
              </Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="tag-color"
                  value={color || "#6b7280"}
                  onChange={(e) => setColor(e.target.value)}
                  className="size-8 rounded border border-input cursor-pointer"
                />
                <Input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Inherit from category"
                  className="flex-1"
                />
                {color && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setColor("")}
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button type="submit" disabled={pending || !name.trim()}>
              {pending
                ? isEdit
                  ? "Saving..."
                  : "Creating..."
                : isEdit
                  ? "Save Changes"
                  : "Create Tag"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Delete Confirmation Dialog ─────────────────────────────────

function DeleteConfirmDialog({
  title,
  description,
  onConfirm,
}: {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}) {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  async function handleDelete() {
    setPending(true);
    try {
      await onConfirm();
      setOpen(false);
    } catch (err: any) {
      alert(err.message ?? "Failed to delete");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="icon-xs" />}>
        <Trash2Icon className="size-3 text-destructive" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={pending}
          >
            {pending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
