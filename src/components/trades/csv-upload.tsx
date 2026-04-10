"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileSpreadsheet, Check, AlertCircle } from "lucide-react";
import { importTrades } from "@/actions/import";
import type { BrokerFormat } from "@/lib/csv/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const brokerOptions: { value: BrokerFormat; label: string }[] = [
  { value: "generic", label: "Generic CSV" },
  { value: "interactive-brokers", label: "Interactive Brokers" },
  { value: "metatrader", label: "MetaTrader 4/5" },
  { value: "tradovate", label: "Tradovate" },
  { value: "thinkorswim", label: "ThinkorSwim" },
];

export function CsvUpload() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [format, setFormat] = useState<BrokerFormat>("generic");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    imported: number;
    skipped: number;
    errors: number;
  } | null>(null);
  const [error, setError] = useState("");

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped?.name.endsWith(".csv")) setFile(dropped);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  }

  async function handleImport() {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const text = await file.text();
      const res = await importTrades(text, format);
      setResult(res);
    } catch (err: any) {
      setError(err.message ?? "Import failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Broker Format</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-w-sm">
            <Label>Select your broker</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as BrokerFormat)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {brokerOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload CSV</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileRef.current?.click()}
            className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 p-12 text-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
          >
            {file ? (
              <>
                <FileSpreadsheet className="h-10 w-10 text-emerald-500 mb-3" />
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </>
            ) : (
              <>
                <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="font-medium">Drop your CSV file here</p>
                <p className="text-sm text-muted-foreground">
                  or click to browse
                </p>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {result && (
        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Check className="h-5 w-5 text-emerald-500" />
              <p className="font-medium">Import Complete</p>
            </div>
            <p className="text-sm text-muted-foreground">
              {result.imported} trades imported, {result.skipped} skipped
              (duplicates), {result.errors} errors
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => router.push("/trades")}
            >
              View Trades
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button onClick={handleImport} disabled={!file || loading}>
          {loading ? "Importing..." : "Import Trades"}
        </Button>
      </div>
    </div>
  );
}
