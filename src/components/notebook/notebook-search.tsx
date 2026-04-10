"use client";

import { useRouter } from "next/navigation";
import { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";

interface NotebookSearchProps {
  defaultValue?: string;
}

export function NotebookSearch({ defaultValue }: NotebookSearchProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue ?? "");

  const handleSearch = useCallback(
    (term: string) => {
      const params = new URLSearchParams();
      if (term.trim()) {
        params.set("search", term.trim());
      }
      const query = params.toString();
      router.push(`/notebook${query ? `?${query}` : ""}`);
    },
    [router]
  );

  return (
    <Input
      placeholder="Search notebooks..."
      value={value}
      onChange={(e) => {
        setValue(e.target.value);
        if (e.target.value === "") {
          handleSearch("");
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          handleSearch(value);
        }
      }}
      className="max-w-sm"
    />
  );
}
