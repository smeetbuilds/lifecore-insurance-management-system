import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronLeft, ChevronRight, Filter, Search, Download, FileText, Inbox } from 'lucide-react';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  className?: string;
  render?: (value: any, row: any) => React.ReactNode;
}

interface ResponsiveTableProps {
  data: any[];
  columns: Column[];
  loading?: boolean;
  onRowClick?: (row: any) => void;
  className?: string;
  searchable?: boolean;
  filterable?: boolean;
  exportable?: boolean;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
}

export const ResponsiveTable: React.FC<ResponsiveTableProps> = ({
  data,
  columns,
  loading = false,
  onRowClick,
  className,
  searchable = false,
  filterable = false,
  exportable = false,
  pageSize = 10,
  emptyTitle = 'No data found',
  emptyDescription = 'There are no records to display at this time.'
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortColumn, setSortColumn] = React.useState<string | null>(null);
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = React.useState(1);

  const filteredData = React.useMemo(() => {
    if (!searchTerm) return data;
    return data.filter(row =>
      columns.some(column => {
        const value = row[column.key];
        return value?.toString().toLowerCase().includes(searchTerm.toLowerCase());
      })
    );
  }, [data, searchTerm, columns]);

  const sortedData = React.useMemo(() => {
    if (!sortColumn) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortColumn, sortDirection]);

  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  React.useEffect(() => { setCurrentPage(1); }, [searchTerm, sortColumn, sortDirection]);

  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="flex gap-3">
          <div className="h-9 flex-1 bg-muted animate-pulse rounded-md" />
          <div className="h-9 w-24 bg-muted animate-pulse rounded-md" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 bg-muted animate-pulse rounded-md" style={{ animationDelay: `${i * 100}ms` }} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('space-y-3 sm:space-y-4', className)}>
      {/* Search, Filter & Export Bar */}
      {(searchable || filterable || exportable) && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 items-stretch sm:items-center justify-between">
          {searchable && (
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10"
              />
            </div>
          )}
          <div className="flex gap-2">
            {filterable && (
              <Button variant="outline" size="sm" className="gap-2 flex-1 sm:flex-none">
                <Filter className="w-4 h-4" />
                <span className="sm:inline">Filters</span>
              </Button>
            )}
            {exportable && (
              <Button variant="outline" size="sm" className="gap-2 flex-1 sm:flex-none">
                <Download className="w-4 h-4" />
                <span className="sm:inline">Export</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Results count */}
      {searchTerm && (
        <div className="text-xs text-muted-foreground">
          Showing {sortedData.length} of {data.length} results
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden md:block table-responsive rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              {columns.map((column) => (
                <TableHead 
                  key={column.key} 
                  className={cn(column.className, column.sortable && 'cursor-pointer hover:bg-muted/50 select-none transition-colors')}
                  onClick={() => column.sortable && handleSort(column.key)}
                >
                  <div className="flex items-center gap-1.5">
                    {column.label}
                    {column.sortable && (
                      <ChevronDown 
                        className={cn(
                          'w-3.5 h-3.5 transition-transform text-muted-foreground',
                          sortColumn === column.key && 'text-foreground',
                          sortColumn === column.key && sortDirection === 'desc' && 'rotate-180'
                        )} 
                      />
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map((row, index) => (
              <TableRow 
                key={index}
                className={cn(
                  'hover:bg-muted/40 transition-colors animate-fade-in',
                  onRowClick && 'cursor-pointer'
                )}
                style={{ animationDelay: `${index * 30}ms` }}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((column) => (
                  <TableCell key={column.key} className={column.className}>
                    {column.render 
                      ? column.render(row[column.key], row)
                      : row[column.key]
                    }
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2 sm:space-y-3">
        {paginatedData.map((row, index) => (
          <Card 
            key={index} 
            className={cn(
              'card-enhanced transition-all animate-fade-in',
              onRowClick && 'cursor-pointer active:scale-[0.98]'
            )}
            style={{ animationDelay: `${index * 50}ms` }}
            onClick={() => onRowClick?.(row)}
          >
            <CardContent className="p-3 sm:p-4 space-y-2">
              {columns.map((column, colIndex) => (
                <div key={column.key} className={cn(
                  "flex justify-between items-center gap-2",
                  colIndex === 0 && "pb-1.5 border-b mb-0.5"
                )}>
                  <span className="text-[11px] sm:text-xs font-medium text-muted-foreground flex-shrink-0">
                    {column.label}
                  </span>
                  <span className={cn("text-xs sm:text-sm font-medium text-foreground text-right", colIndex === 0 && "font-semibold")}>
                    {column.render 
                      ? column.render(row[column.key], row)
                      : row[column.key]
                    }
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {sortedData.length === 0 && (
        <div className="text-center py-16 space-y-4 animate-fade-in">
          <div className="w-16 h-16 mx-auto bg-muted rounded-2xl flex items-center justify-center">
            <Inbox className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">{emptyTitle}</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">{emptyDescription}</p>
          </div>
          {searchTerm && (
            <Button 
              variant="outline" 
              onClick={() => setSearchTerm('')}
              size="sm"
            >
              Clear search
            </Button>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <p className="text-xs text-muted-foreground">
            Page {currentPage} of {totalPages} · {sortedData.length} records
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let page: number;
              if (totalPages <= 5) {
                page = i + 1;
              } else if (currentPage <= 3) {
                page = i + 1;
              } else if (currentPage >= totalPages - 2) {
                page = totalPages - 4 + i;
              } else {
                page = currentPage - 2 + i;
              }
              return (
                <Button
                  key={page}
                  variant={currentPage === page ? 'default' : 'outline'}
                  size="sm"
                  className="h-8 w-8 p-0 text-xs"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
