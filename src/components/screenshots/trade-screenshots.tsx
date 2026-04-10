"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScreenshotUpload } from "./screenshot-upload";
import { ScreenshotGallery } from "./screenshot-gallery";
import { ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TradeScreenshotsProps {
  tradeId: string;
  screenshots: Array<{
    id: string;
    url: string;
    filename: string | null;
    sortOrder: number;
    createdAt: Date;
  }>;
}

export function TradeScreenshots({ tradeId, screenshots }: TradeScreenshotsProps) {
  const router = useRouter();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ImageIcon className="size-4 text-muted-foreground" />
          <CardTitle>Screenshots</CardTitle>
          {screenshots.length > 0 && (
            <Badge variant="secondary">{screenshots.length}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ScreenshotUpload
          tradeId={tradeId}
          onUploadComplete={() => router.refresh()}
        />
        <ScreenshotGallery
          screenshots={screenshots}
          tradeId={tradeId}
        />
      </CardContent>
    </Card>
  );
}
