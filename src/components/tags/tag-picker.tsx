"use client";

import * as React from "react";
import { ChevronsUpDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { TagBadge } from "./tag-badge";

interface Tag {
  id: string;
  name: string;
  color: string | null;
  categoryId: string;
}

interface TagCategory {
  id: string;
  name: string;
  color: string;
  tags: Tag[];
}

interface TagPickerProps {
  categories: TagCategory[];
  selectedTagIds: string[];
  onChange: (tagIds: string[]) => void;
  placeholder?: string;
}

export function TagPicker({
  categories,
  selectedTagIds,
  onChange,
  placeholder = "Select tags...",
}: TagPickerProps) {
  const [open, setOpen] = React.useState(false);

  // Build a flat lookup for selected tags
  const tagMap = React.useMemo(() => {
    const map = new Map<string, Tag & { categoryColor: string }>();
    for (const cat of categories) {
      for (const tag of cat.tags) {
        map.set(tag.id, { ...tag, categoryColor: cat.color });
      }
    }
    return map;
  }, [categories]);

  const selectedTags = selectedTagIds
    .map((id) => tagMap.get(id))
    .filter(Boolean) as (Tag & { categoryColor: string })[];

  function toggleTag(tagId: string) {
    if (selectedTagIds.includes(tagId)) {
      onChange(selectedTagIds.filter((id) => id !== tagId));
    } else {
      onChange([...selectedTagIds, tagId]);
    }
  }

  // Filter out empty categories
  const nonEmptyCategories = categories.filter((c) => c.tags.length > 0);

  return (
    <div className="flex flex-col gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button variant="outline" className="w-full justify-between" />
          }
        >
          <span className="truncate text-muted-foreground">
            {selectedTags.length > 0
              ? `${selectedTags.length} tag${selectedTags.length > 1 ? "s" : ""} selected`
              : placeholder}
          </span>
          <ChevronsUpDownIcon className="size-4 opacity-50" />
        </PopoverTrigger>
        <PopoverContent className="w-72 p-0" align="start">
          <Command>
            <CommandInput placeholder="Search tags..." />
            <CommandList>
              <CommandEmpty>No tags found.</CommandEmpty>
              {nonEmptyCategories.map((category) => (
                <CommandGroup
                  key={category.id}
                  heading={
                    <span className="flex items-center gap-1.5">
                      <span
                        className="size-2 rounded-full shrink-0"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </span>
                  }
                >
                  {category.tags.map((tag) => {
                    const isSelected = selectedTagIds.includes(tag.id);
                    return (
                      <CommandItem
                        key={tag.id}
                        value={`${category.name} ${tag.name}`}
                        onSelect={() => toggleTag(tag.id)}
                        data-checked={isSelected || undefined}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="size-2 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                tag.color ?? category.color,
                            }}
                          />
                          {tag.name}
                        </span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedTags.map((tag) => (
            <TagBadge
              key={tag.id}
              name={tag.name}
              color={tag.color}
              categoryColor={tag.categoryColor}
              onRemove={() => toggleTag(tag.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
