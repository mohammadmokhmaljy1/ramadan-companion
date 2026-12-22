import { flexRender } from '@tanstack/react-table';
import type { RowData } from '@tanstack/react-table';
import type { LegacyTable } from '@tanstack/react-table/legacy';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

interface DataTableProps<TData extends RowData> {
  table: LegacyTable<TData>;
  emptyMessage: string;
  isLoading?: boolean;
  loadingMessage?: string;
  onRowClick?: (row: TData) => void;
}

export function DataTable<TData extends RowData>({
  table,
  emptyMessage,
  isLoading = false,
  loadingMessage = 'Loading...',
  onRowClick,
}: DataTableProps<TData>) {
  const columnCount = Math.max(table.getAllColumns().length, 1);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#1c3b32] bg-[#0d261f]">
      <div className="[scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-b border-[#1d3c33] bg-[#112e26] hover:bg-[#112e26]"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="h-12 px-5 text-start text-xs font-semibold text-[#8faea3]"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody className="divide-y divide-[#18352c]">
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-32 text-center text-[#7d9c91]">
                  {loadingMessage}
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? 'selected' : undefined}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  onKeyDown={
                    onRowClick
                      ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onRowClick(row.original);
                          }
                        }
                      : undefined
                  }
                  tabIndex={onRowClick ? 0 : undefined}
                  className={
                    onRowClick
                      ? 'cursor-pointer transition-colors hover:bg-[#13332a]/70 focus-visible:ring-2 focus-visible:ring-[#2f9e73]/60 focus-visible:outline-none'
                      : 'transition-colors hover:bg-[#13332a]/40'
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="px-5 py-3.5 text-[#eef6f2]">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-32 text-center text-[#7d9c91]">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
