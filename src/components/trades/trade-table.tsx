"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { format, formatDistanceStrict } from "date-fns";
import { ArrowUpDown, ChevronLeft, ChevronRight, Columns3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPnl, pnlColor } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Trade {
  id: string;
  symbol: string;
  side: "long" | "short";
  assetType: string;
  status: string;
  entryPrice: string;
  exitPrice: string | null;
  quantity: string;
  tradeDate: string;
  entryDate: string | Date;
  exitDate: string | Date | null;
  pnl: string | null;
  netPnl: string | null;
  rMultiple: string | null;
  duration: number | null;
  fees: string;
}

const columns: ColumnDef<Trade>[] = [
  {
    accessorKey: "tradeDate",
    header: ({ column }) => (
      <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
        Date <ArrowUpDown className="ml-1 h-3 w-3" />
      </Button>
    ),
    cell: ({ row }) => format(new Date(row.getValue("tradeDate")), "MMM d, yyyy"),
  },
  {
    accessorKey: "symbol",
    header: ({ column }) => (
      <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
        Symbol <ArrowUpDown className="ml-1 h-3 w-3" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="font-medium">{row.getValue("symbol")}</span>
    ),
  },
  {
    accessorKey: "side",
    header: "Side",
    cell: ({ row }) => {
      const side = row.getValue("side") as string;
      return (
        <Badge variant={side === "long" ? "default" : "destructive"} className="text-xs">
          {side.toUpperCase()}
        </Badge>
      );
    },
  },
  {
    accessorKey: "entryPrice",
    header: "Entry",
    cell: ({ row }) => `$${parseFloat(row.getValue("entryPrice")).toFixed(2)}`,
  },
  {
    accessorKey: "exitPrice",
    header: "Exit",
    cell: ({ row }) => {
      const val = row.getValue("exitPrice") as string | null;
      return val ? `$${parseFloat(val).toFixed(2)}` : "—";
    },
  },
  {
    accessorKey: "quantity",
    header: "Qty",
    cell: ({ row }) => parseFloat(row.getValue("quantity")).toLocaleString(),
  },
  {
    accessorKey: "netPnl",
    header: ({ column }) => (
      <Button variant="ghost" size="sm" onClick={() => column.toggleSorting()}>
        Net P&L <ArrowUpDown className="ml-1 h-3 w-3" />
      </Button>
    ),
    cell: ({ row }) => {
      const val = row.getValue("netPnl") as string | null;
      return (
        <span className={cn("font-medium", pnlColor(val))}>
          {formatPnl(val)}
        </span>
      );
    },
  },
  {
    accessorKey: "rMultiple",
    header: "R",
    cell: ({ row }) => {
      const val = row.getValue("rMultiple") as string | null;
      return val ? (
        <span className={cn(pnlColor(val))}>{parseFloat(val).toFixed(2)}R</span>
      ) : "—";
    },
  },
  {
    accessorKey: "duration",
    header: "Duration",
    cell: ({ row }) => {
      const seconds = row.getValue("duration") as number | null;
      if (!seconds) return "—";
      return formatDistanceStrict(0, seconds * 1000);
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return (
        <Badge variant="outline" className="text-xs capitalize">
          {status}
        </Badge>
      );
    },
  },
];

interface TradeTableProps {
  trades: Trade[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export function TradeTable({ trades, totalCount, page, pageSize }: TradeTableProps) {
  const router = useRouter();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const table = useReactTable({
    data: trades,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    state: { sorting, columnVisibility },
  });

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button variant="outline" size="sm">
              <Columns3 className="mr-2 h-4 w-4" /> Columns
            </Button>
          } />
          <DropdownMenuContent align="end">
            {table.getAllColumns().filter((c) => c.getCanHide()).map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
                className="capitalize"
              >
                {column.id}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => router.push(`/trades/${row.original.id}`)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  No trades found. Import or add your first trade.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {totalCount} trade{totalCount !== 1 ? "s" : ""} total
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => router.push(`/trades?page=${page - 1}`)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">
            Page {page} of {totalPages || 1}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => router.push(`/trades?page=${page + 1}`)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
