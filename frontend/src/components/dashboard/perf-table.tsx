import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Loader2 } from "lucide-react";

export interface Column {
    key: string;
    label: string;
    align?: "left" | "right" | "center";
    /** Função opcional para formatar o valor da célula */
    format?: (value: any, row: any) => React.ReactNode;
}

interface PerfTableProps {
    columns: Column[];
    rows: Record<string, any>[];
    isLoading?: boolean;
    emptyMessage?: string;
}

export function PerfTable({
    columns,
    rows,
    isLoading = false,
    emptyMessage = "Sem dados para o período selecionado.",
}: PerfTableProps) {
    const alignClass = (align?: string) => {
        if (align === "right") return "text-right";
        if (align === "center") return "text-center";
        return "text-left";
    };

    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow className="border-slate-800 hover:bg-transparent">
                        {columns.map((col) => (
                            <TableHead
                                key={col.key}
                                className={`text-slate-400 text-xs ${alignClass(col.align)}`}
                            >
                                {col.label}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow className="border-transparent hover:bg-transparent">
                            <TableCell colSpan={columns.length} className="py-12 text-center">
                                <Loader2 className="h-6 w-6 animate-spin text-blue-500 mx-auto" />
                            </TableCell>
                        </TableRow>
                    ) : rows.length === 0 ? (
                        <TableRow className="border-transparent hover:bg-transparent">
                            <TableCell
                                colSpan={columns.length}
                                className="py-10 text-center text-sm text-slate-600"
                            >
                                {emptyMessage}
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.map((row, idx) => (
                            <TableRow key={idx} className="border-slate-800 hover:bg-slate-800/40">
                                {columns.map((col) => (
                                    <TableCell
                                        key={col.key}
                                        className={`text-slate-300 text-xs py-3 ${alignClass(col.align)}`}
                                    >
                                        {col.format
                                            ? col.format(row[col.key], row)
                                            : row[col.key] ?? "—"}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
