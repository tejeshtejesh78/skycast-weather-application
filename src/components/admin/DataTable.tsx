// Reusable DataTable component with sorting, filtering, and pagination
import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Search } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  width?: string;
}

interface FilterOption {
  label: string;
  value: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  searchable?: boolean;
  searchPlaceholder?: string;
  filterable?: boolean;
  filterOptions?: FilterOption[];
  pagination?: boolean;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  actions?: (row: T) => React.ReactNode;
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
}

function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchable = false,
  searchPlaceholder = 'Search...',
  filterable = false,
  filterOptions = [],
  pagination = true,
  pageSize = 10,
  onRowClick,
  actions,
  loading = false,
  error = null,
  onRetry,
  emptyMessage = 'No data available',
  emptyIcon,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [filterValue, setFilterValue] = useState('');

  // Filter data based on search query
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply search filter
    if (searchQuery && searchable) {
      result = result.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply custom filter
    if (filterValue && filterable) {
      // This is a simple implementation - can be customized based on needs
      result = result.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(filterValue.toLowerCase())
        )
      );
    }

    return result;
  }, [data, searchQuery, filterValue, searchable, filterable]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];

      if (aValue === bValue) return 0;

      const comparison = aValue > bValue ? 1 : -1;
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredData, sortKey, sortDirection]);

  // Paginate data
  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData;

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage, pageSize, pagination]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Error state
  if (error && !loading) {
    return (
      <div className="space-y-4">
        <div className="liquid-glass-medium p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-full bg-destructive/10 p-3">
              <svg className="h-6 w-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-1">Error Loading Data</h3>
              <p className="text-sm text-muted-foreground mb-4">{error.message || 'An unexpected error occurred'}</p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors min-h-[44px]"
                >
                  Try Again
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {/* Search and Filter Skeleton */}
        {(searchable || filterable) && (
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
            {searchable && (
              <div className="flex-1">
                <div className="h-[44px] bg-muted rounded-md animate-pulse" />
              </div>
            )}
            {filterable && (
              <div className="h-[44px] w-full md:w-[150px] bg-muted rounded-md animate-pulse" />
            )}
          </div>
        )}

        {/* Table Skeleton */}
        <div className="liquid-glass-medium overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b bg-muted/50">
                <tr>
                  {columns.map((column) => (
                    <th key={column.key} className="px-3 md:px-4 py-3 text-left">
                      <div className="h-4 bg-muted rounded animate-pulse w-24" />
                    </th>
                  ))}
                  {actions && (
                    <th className="px-4 py-3 text-left">
                      <div className="h-4 bg-muted rounded animate-pulse w-16" />
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {Array.from({ length: pageSize }).map((_, rowIndex) => (
                  <tr key={rowIndex}>
                    {columns.map((column) => (
                      <td key={column.key} className="px-3 md:px-4 py-3">
                        <div className="h-4 bg-muted rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
                      </td>
                    ))}
                    {actions && (
                      <td className="px-3 md:px-4 py-3">
                        <div className="flex items-center gap-1.5 md:gap-2">
                          <div className="h-8 w-8 bg-muted rounded animate-pulse" />
                          <div className="h-8 w-8 bg-muted rounded animate-pulse" />
                          <div className="h-8 w-8 bg-muted rounded animate-pulse" />
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination Skeleton */}
        {pagination && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 md:gap-4">
            <div className="h-4 w-48 bg-muted rounded animate-pulse" />
            <div className="flex gap-1.5 md:gap-2">
              <div className="h-[44px] w-20 bg-muted rounded-md animate-pulse" />
              <div className="h-[44px] w-[44px] bg-muted rounded-md animate-pulse" />
              <div className="h-[44px] w-[44px] bg-muted rounded-md animate-pulse" />
              <div className="h-[44px] w-[44px] bg-muted rounded-md animate-pulse" />
              <div className="h-[44px] w-20 bg-muted rounded-md animate-pulse" />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter Bar */}
      {(searchable || filterable) && (
        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 xl:gap-6">
          {searchable && (
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 xl:h-5 xl:w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-md liquid-glass px-10 xl:px-12 py-2.5 md:py-2 xl:py-3 text-sm xl:text-base focus:outline-none focus:ring-2 focus:ring-primary min-h-[44px]"
              />
            </div>
          )}
          {filterable && filterOptions.length > 0 && (
            <select
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              className="rounded-md liquid-glass px-4 xl:px-5 py-2.5 md:py-2 xl:py-3 text-sm xl:text-base focus:outline-none focus:ring-2 focus:ring-primary min-h-[44px] md:min-w-[150px] xl:min-w-[180px]"
            >
              <option value="">All</option>
              {filterOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Table */}
      <div className="liquid-glass-medium overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={cn(
                      'px-3 md:px-4 xl:px-6 py-3 xl:py-4 text-left text-xs md:text-sm xl:text-base font-medium',
                      column.sortable && 'cursor-pointer hover:bg-muted',
                      column.width
                    )}
                    onClick={() => column.sortable && handleSort(column.key)}
                  >
                    <div className="flex items-center gap-1.5 md:gap-2">
                      <span className="truncate">{column.header}</span>
                      {column.sortable && sortKey === column.key && (
                        <>
                          {sortDirection === 'asc' ? (
                            <ChevronUp className="h-3.5 w-3.5 md:h-4 md:w-4 xl:h-5 xl:w-5 flex-shrink-0" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 md:h-4 md:w-4 xl:h-5 xl:w-5 flex-shrink-0" />
                          )}
                        </>
                      )}
                    </div>
                  </th>
                ))}
                {actions && (
                  <th className="px-4 xl:px-6 py-3 xl:py-4 text-left text-xs md:text-sm xl:text-base font-medium">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y">
              {paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="px-4 py-12 text-center"
                  >
                    <div className="flex flex-col items-center gap-3">
                      {emptyIcon || (
                        <svg className="h-12 w-12 text-muted-foreground/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                      )}
                      <p className="text-sm text-muted-foreground">{emptyMessage}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, index) => (
                  <tr
                    key={index}
                    onClick={() => onRowClick?.(row)}
                    className={cn(
                      'hover:bg-muted/50 transition-colors',
                      onRowClick && 'cursor-pointer'
                    )}
                  >
                    {columns.map((column) => (
                      <td key={column.key} className="px-3 md:px-4 xl:px-6 py-3 xl:py-4 text-xs md:text-sm xl:text-base">
                        <div className="truncate max-w-[200px] md:max-w-none">
                          {column.render
                            ? column.render(row[column.key], row)
                            : row[column.key]}
                        </div>
                      </td>
                    ))}
                    {actions && (
                      <td className="px-3 md:px-4 xl:px-6 py-3 xl:py-4 text-sm xl:text-base">
                        <div className="flex items-center gap-1.5 md:gap-2 xl:gap-3">
                          {actions(row)}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 md:gap-4 xl:gap-6">
          <p className="text-xs md:text-sm xl:text-base text-muted-foreground">
            Showing {(currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, sortedData.length)} of{' '}
            {sortedData.length} results
          </p>
          <div className="flex gap-1.5 md:gap-2 xl:gap-3 flex-wrap justify-center">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 xl:px-4 py-2 xl:py-2.5 rounded-md border bg-background text-xs md:text-sm xl:text-base disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent min-h-[44px] min-w-[44px] md:min-w-0"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              // Show first, last, current, and adjacent pages on tablet
              let page;
              if (totalPages <= 5) {
                page = i + 1;
              } else if (currentPage <= 3) {
                page = i + 1;
              } else if (currentPage >= totalPages - 2) {
                page = totalPages - 4 + i;
              } else {
                page = currentPage - 2 + i;
              }
              return page;
            }).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={cn(
                  'px-3 xl:px-4 py-2 xl:py-2.5 rounded-md border text-xs md:text-sm xl:text-base hover:bg-accent min-h-[44px] min-w-[44px]',
                  currentPage === page
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background'
                )}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 xl:px-4 py-2 xl:py-2.5 rounded-md border bg-background text-xs md:text-sm xl:text-base disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent min-h-[44px] min-w-[44px] md:min-w-0"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
