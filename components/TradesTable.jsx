"use client";

import { cn } from "@/lib/utils";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/Select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    flexRender,
    getCoreRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import {
    ChevronDown,
    ChevronFirst,
    ChevronLast,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    CircleAlert,
    CircleX,
    Columns3,
    Ellipsis,
    Filter,
    ListFilter,
    Plus,
    Trash,
    Info,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import useTradeStore from "@/store/useTradeStore";
import { getIdentity } from "@/utils/identity";
import { AddTradeModal } from "@/components/AddTradeModal";
import { ChargesModal } from "@/components/ChargesModal";

// Custom filter function for multi-column searching
const multiColumnFilterFn = (row, columnId, filterValue) => {
    const searchableRowContent = `${row.original.stock_name} ${row.original.trade_type}`.toLowerCase();
    const searchTerm = (filterValue ?? "").toLowerCase();
    return searchableRowContent.includes(searchTerm);
};

const statusFilterFn = (row, columnId, filterValue) => {
    if (!filterValue?.length) return true;
    const status = row.getValue(columnId);
    return filterValue.includes(status);
};

const columns = [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
            />
        ),
        size: 28,
        enableSorting: false,
        enableHiding: false,
    },
    {
        header: "Stock Name",
        accessorKey: "stock_name",
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium">{row.getValue("stock_name")}</span>
                {row.original.status === 'OPEN' && (
                    <span className="text-[10px] text-indigo-400 font-semibold tracking-wider">OPEN</span>
                )}
            </div>
        ),
        size: 180,
        filterFn: multiColumnFilterFn,
        enableHiding: false,
    },
    {
        header: "Quantity",
        accessorKey: "qty",
        size: 80,
    },
    {
        header: "Trade Type",
        accessorKey: "trade_type",
        cell: ({ row }) => (
            <Badge variant="outline" className="capitalize">
                {row.getValue("trade_type")}
            </Badge>
        ),
        size: 120,
        filterFn: statusFilterFn,
    },
    {
        header: "Buy Price",
        accessorKey: "buy_price",
        cell: ({ row }) => {
            const amount = parseFloat(row.getValue("buy_price"));
            return new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "INR",
            }).format(amount);
        },
        size: 120,
    },
    {
        header: "Sell Price",
        accessorKey: "sell_price",
        cell: ({ row }) => {
            if (row.original.status === 'OPEN') return <span className="text-gray-500">-</span>;
            const amount = parseFloat(row.getValue("sell_price"));
            return new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "INR",
            }).format(amount);
        },
        size: 120,
    },
    {
        header: "Buy Value",
        accessorKey: "buy_value",
        cell: ({ row }) => {
            const amount = parseFloat(row.getValue("buy_value"));
            return new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "INR",
            }).format(amount);
        },
        size: 120,
    },
    {
        header: "Sell Value",
        accessorKey: "sell_value",
        cell: ({ row }) => {
            if (row.original.status === 'OPEN') return <span className="text-gray-500">-</span>;
            const amount = parseFloat(row.getValue("sell_value"));
            return new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "INR",
            }).format(amount);
        },
        size: 120,
    },
    {
        header: "Realized P&L",
        accessorKey: "gross_pnl",
        cell: ({ row }) => {
            if (row.original.status === 'OPEN') return <span className="text-gray-500">-</span>;
            const amount = parseFloat(row.getValue("gross_pnl"));
            const isPositive = amount > 0;
            const isNegative = amount < 0;
            return (
                <span className={cn(
                    "font-medium",
                    isPositive ? "text-green-500" : isNegative ? "text-red-500" : "text-gray-400"
                )}>
                    {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "INR",
                    }).format(amount)}
                </span>
            );
        },
        size: 120,
    },
    {
        header: "Total Charges",
        accessorKey: "total_charges",
        cell: ({ row }) => {
            const amount = parseFloat(row.getValue("total_charges") || 0);
            return (
                <span className="text-red-400">
                    {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "INR",
                    }).format(amount)}
                </span>
            );
        },
        size: 120,
    },
    {
        header: "Net P&L",
        accessorKey: "net_pnl",
        cell: ({ row }) => {
            const amount = parseFloat(row.getValue("net_pnl"));
            const isPositive = amount > 0;
            const isNegative = amount < 0;
            return (
                <div className="flex items-center gap-2">
                    <Badge
                        className={cn(
                            isPositive ? "bg-green-500/15 text-green-500 hover:bg-green-500/25" : isNegative ? "bg-red-500/15 text-red-500 hover:bg-red-500/25" : "bg-gray-500/15 text-gray-400 hover:bg-gray-500/25",
                            "border-0"
                        )}
                    >
                        {new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "INR",
                        }).format(amount)}
                    </Badge>
                    <button
                        onClick={() => useTradeStore.getState().setChargesModalOpen(true, row.original)}
                        className="text-gray-400 hover:text-white transition-colors"
                        title="View Detailed Charges"
                    >
                        <Info size={14} />
                    </button>
                </div>
            );
        },
        size: 160,
    },
    {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => <RowActions row={row} />,
        size: 60,
        enableHiding: false,
    },
];

export default function TradesTable() {
    const id = useId();
    const [columnFilters, setColumnFilters] = useState([]);
    const [columnVisibility, setColumnVisibility] = useState({});
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    });
    const inputRef = useRef(null);

    const [sorting, setSorting] = useState([
        {
            id: "stock_name",
            desc: false,
        },
    ]);

    const { filteredTrades: trades, fetchTrades, deleteTrade, setAddModalOpen } = useTradeStore();

    useEffect(() => {
        const userId = getIdentity();
        fetchTrades(userId);
    }, [fetchTrades]);

    const handleDeleteRows = async () => {
        const selectedRows = table.getSelectedRowModel().rows;
        for (const row of selectedRows) {
            await deleteTrade(row.original._id);
        }
        table.resetRowSelection();
    };

    const table = useReactTable({
        data: trades,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onSortingChange: setSorting,
        enableSortingRemoval: false,
        getPaginationRowModel: getPaginationRowModel(),
        onPaginationChange: setPagination,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        state: {
            sorting,
            pagination,
            columnFilters,
            columnVisibility,
        },
    });

    // Get unique trade_type values
    const uniqueTypeValues = useMemo(() => {
        const typeColumn = table.getColumn("trade_type");

        if (!typeColumn) return [];

        const values = Array.from(typeColumn.getFacetedUniqueValues().keys());

        return values.sort();
    }, [table.getColumn("trade_type")?.getFacetedUniqueValues()]);

    // Get counts for each trade_type
    const typeCounts = useMemo(() => {
        const typeColumn = table.getColumn("trade_type");
        if (!typeColumn) return new Map();
        return typeColumn.getFacetedUniqueValues();
    }, [table.getColumn("trade_type")?.getFacetedUniqueValues()]);

    const selectedTypes = useMemo(() => {
        const filterValue = table.getColumn("trade_type")?.getFilterValue();
        return filterValue ?? [];
    }, [table.getColumn("trade_type")?.getFilterValue()]);

    const handleTypeChange = (checked, value) => {
        const filterValue = table.getColumn("trade_type")?.getFilterValue();
        const newFilterValue = filterValue ? [...filterValue] : [];

        if (checked) {
            newFilterValue.push(value);
        } else {
            const index = newFilterValue.indexOf(value);
            if (index > -1) {
                newFilterValue.splice(index, 1);
            }
        }

        table.getColumn("trade_type")?.setFilterValue(newFilterValue.length ? newFilterValue : undefined);
    };

    return (
        <div className="space-y-4 w-full max-w-7xl mx-auto mt-8">
            <AddTradeModal />
            <ChargesModal />
            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    {/* Filter by name */}
                    <div className="relative">
                        <Input
                            id={`${id}-input`}
                            ref={inputRef}
                            className={cn(
                                "peer min-w-60 ps-9 border-white/10 bg-gray-800/40 text-white placeholder:text-gray-400 focus-visible:ring-indigo-500/50",
                                Boolean(table.getColumn("stock_name")?.getFilterValue()) && "pe-9",
                            )}
                            value={(table.getColumn("stock_name")?.getFilterValue() ?? "")}
                            onChange={(e) => table.getColumn("stock_name")?.setFilterValue(e.target.value)}
                            placeholder="Filter by stock name..."
                            type="text"
                            aria-label="Filter by stock name"
                        />
                        <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground/80 peer-disabled:opacity-50">
                            <ListFilter size={16} strokeWidth={2} aria-hidden="true" />
                        </div>
                        {Boolean(table.getColumn("stock_name")?.getFilterValue()) && (
                            <button
                                className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-lg text-muted-foreground/80 outline-offset-2 transition-colors hover:text-foreground focus:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label="Clear filter"
                                onClick={() => {
                                    table.getColumn("stock_name")?.setFilterValue("");
                                    if (inputRef.current) {
                                        inputRef.current.focus();
                                    }
                                }}
                            >
                                <CircleX size={16} strokeWidth={2} aria-hidden="true" />
                            </button>
                        )}
                    </div>
                    {/* Filter by type */}
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="glass">
                                <Filter
                                    className="-ms-1 me-2 opacity-60"
                                    size={16}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                                Type
                                {selectedTypes.length > 0 && (
                                    <span className="-me-1 ms-3 inline-flex h-5 max-h-full items-center rounded border border-border bg-background px-1 font-[inherit] text-[0.625rem] font-medium text-muted-foreground/70">
                                        {selectedTypes.length}
                                    </span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="min-w-36 p-3" align="start">
                            <div className="space-y-3">
                                <div className="text-xs font-medium text-muted-foreground">Filters</div>
                                <div className="space-y-3">
                                    {uniqueTypeValues.map((value, i) => (
                                        <div key={value} className="flex items-center gap-2">
                                            <Checkbox
                                                id={`${id}-${i}`}
                                                checked={selectedTypes.includes(value)}
                                                onCheckedChange={(checked) => handleTypeChange(checked, value)}
                                            />
                                            <Label
                                                htmlFor={`${id}-${i}`}
                                                className="flex grow justify-between gap-2 font-normal capitalize"
                                            >
                                                {value}{" "}
                                                <span className="ms-2 text-xs text-muted-foreground">
                                                    {typeCounts.get(value)}
                                                </span>
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                    {/* Toggle columns visibility */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="glass">
                                <Columns3
                                    className="-ms-1 me-2 opacity-60"
                                    size={16}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                                View
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                            {table
                                .getAllColumns()
                                .filter((column) => column.getCanHide())
                                .map((column) => {
                                    return (
                                        <DropdownMenuCheckboxItem
                                            key={column.id}
                                            className="capitalize"
                                            checked={column.getIsVisible()}
                                            onCheckedChange={(value) => column.toggleVisibility(!!value)}
                                            onSelect={(event) => event.preventDefault()}
                                        >
                                            {column.id}
                                        </DropdownMenuCheckboxItem>
                                    );
                                })}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <div className="flex items-center gap-3">
                    {/* Delete button */}
                    {table.getSelectedRowModel().rows.length > 0 && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button className="ml-auto" variant="glass">
                                    <Trash
                                        className="-ms-1 me-2 opacity-60"
                                        size={16}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                    Delete
                                    <span className="-me-1 ms-3 inline-flex h-5 max-h-full items-center rounded border border-border bg-background px-1 font-[inherit] text-[0.625rem] font-medium text-muted-foreground/70">
                                        {table.getSelectedRowModel().rows.length}
                                    </span>
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <div className="flex flex-col gap-2 max-sm:items-center sm:flex-row sm:gap-4">
                                    <div
                                        className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border"
                                        aria-hidden="true"
                                    >
                                        <CircleAlert className="opacity-80" size={16} strokeWidth={2} />
                                    </div>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete{" "}
                                            {table.getSelectedRowModel().rows.length} selected{" "}
                                            {table.getSelectedRowModel().rows.length === 1 ? "row" : "rows"}.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                </div>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteRows}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                    {/* Add Trade button */}
                    <Button className="ml-auto" variant="glass" onClick={() => setAddModalOpen(true)}>
                        <Plus className="-ms-1 me-2 opacity-60" size={16} strokeWidth={2} aria-hidden="true" />
                        Add Trade
                    </Button>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-gray-800/40 backdrop-blur-sm">
                <Table className="table-fixed">
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="hover:bg-transparent">
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead
                                            key={header.id}
                                            style={{ width: `${header.getSize()}px` }}
                                            className="h-11"
                                        >
                                            {header.isPlaceholder ? null : header.column.getCanSort() ? (
                                                <div
                                                    className={cn(
                                                        header.column.getCanSort() &&
                                                        "flex h-full cursor-pointer select-none items-center justify-between gap-2",
                                                    )}
                                                    onClick={header.column.getToggleSortingHandler()}
                                                    onKeyDown={(e) => {
                                                        // Enhanced keyboard handling for sorting
                                                        if (
                                                            header.column.getCanSort() &&
                                                            (e.key === "Enter" || e.key === " ")
                                                        ) {
                                                            e.preventDefault();
                                                            header.column.getToggleSortingHandler()?.(e);
                                                        }
                                                    }}
                                                    tabIndex={header.column.getCanSort() ? 0 : undefined}
                                                >
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                    {{
                                                        asc: (
                                                            <ChevronUp
                                                                className="shrink-0 opacity-60"
                                                                size={16}
                                                                strokeWidth={2}
                                                                aria-hidden="true"
                                                            />
                                                        ),
                                                        desc: (
                                                            <ChevronDown
                                                                className="shrink-0 opacity-60"
                                                                size={16}
                                                                strokeWidth={2}
                                                                aria-hidden="true"
                                                            />
                                                        ),
                                                    }[header.column.getIsSorted()] ?? null}
                                                </div>
                                            ) : (
                                                flexRender(header.column.columnDef.header, header.getContext())
                                            )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="last:py-0">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between gap-8">
                {/* Results per page */}
                <div className="flex items-center gap-3">
                    <Label htmlFor={id} className="max-sm:sr-only">
                        Rows per page
                    </Label>
                    <Select
                        value={table.getState().pagination.pageSize.toString()}
                        onValueChange={(value) => {
                            table.setPageSize(Number(value));
                        }}
                    >
                        <SelectTrigger id={id} className="w-fit whitespace-nowrap border-white/10 bg-gray-800/40 text-white hover:bg-gray-800/60 hover:border-white/20 backdrop-blur-sm focus:ring-indigo-500/50">
                            <SelectValue placeholder="Select number of results" />
                        </SelectTrigger>
                        <SelectContent className="[&_*[role=option]>span]:end-2 [&_*[role=option]>span]:start-auto [&_*[role=option]]:pe-8 [&_*[role=option]]:ps-2">
                            {[5, 10, 25, 50].map((pageSize) => (
                                <SelectItem key={pageSize} value={pageSize.toString()}>
                                    {pageSize}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                {/* Page number information */}
                <div className="flex grow justify-end whitespace-nowrap text-sm text-muted-foreground">
                    <p className="whitespace-nowrap text-sm text-muted-foreground" aria-live="polite">
                        <span className="text-foreground">
                            {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-
                            {Math.min(
                                Math.max(
                                    table.getState().pagination.pageIndex * table.getState().pagination.pageSize +
                                    table.getState().pagination.pageSize,
                                    0,
                                ),
                                table.getRowCount(),
                            )}
                        </span>{" "}
                        of <span className="text-foreground">{table.getRowCount().toString()}</span>
                    </p>
                </div>

                {/* Pagination buttons */}
                <div>
                    <Pagination>
                        <PaginationContent>
                            {/* First page button */}
                            <PaginationItem>
                                <Button
                                    size="icon"
                                    variant="glass"
                                    className="disabled:pointer-events-none disabled:opacity-50"
                                    onClick={() => table.firstPage()}
                                    disabled={!table.getCanPreviousPage()}
                                    aria-label="Go to first page"
                                >
                                    <ChevronFirst size={16} strokeWidth={2} aria-hidden="true" />
                                </Button>
                            </PaginationItem>
                            {/* Previous page button */}
                            <PaginationItem>
                                <Button
                                    size="icon"
                                    variant="glass"
                                    className="disabled:pointer-events-none disabled:opacity-50"
                                    onClick={() => table.previousPage()}
                                    disabled={!table.getCanPreviousPage()}
                                    aria-label="Go to previous page"
                                >
                                    <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
                                </Button>
                            </PaginationItem>
                            {/* Next page button */}
                            <PaginationItem>
                                <Button
                                    size="icon"
                                    variant="glass"
                                    className="disabled:pointer-events-none disabled:opacity-50"
                                    onClick={() => table.nextPage()}
                                    disabled={!table.getCanNextPage()}
                                    aria-label="Go to next page"
                                >
                                    <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
                                </Button>
                            </PaginationItem>
                            {/* Last page button */}
                            <PaginationItem>
                                <Button
                                    size="icon"
                                    variant="glass"
                                    className="disabled:pointer-events-none disabled:opacity-50"
                                    onClick={() => table.lastPage()}
                                    disabled={!table.getCanNextPage()}
                                    aria-label="Go to last page"
                                >
                                    <ChevronLast size={16} strokeWidth={2} aria-hidden="true" />
                                </Button>
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            </div>

        </div>
    );
}

function RowActions({ row }) {
    const { deleteTrade, setAddModalOpen, setSelectedTrade } = useTradeStore();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className="flex justify-end">
                    <Button size="icon" variant="ghost" className="shadow-none" aria-label="Edit item">
                        <Ellipsis size={16} strokeWidth={2} aria-hidden="true" />
                    </Button>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => {
                        setSelectedTrade(row.original);
                        setAddModalOpen(true);
                    }}>
                        <span>Edit</span>
                        <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <span>Duplicate</span>
                        <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => deleteTrade(row.original._id)}>
                    <span>Delete</span>
                    <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
