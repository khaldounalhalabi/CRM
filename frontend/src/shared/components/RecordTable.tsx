import { Link } from "react-router";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Badge } from "@/shared/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/shared/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/shared/ui/table";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { PAGE_SIZE } from "@/shared/config/PAGE_SIZE";
import type { Page } from "@/shared/types/Page";
import { label } from "@/shared/lib/label";
import { display } from "@/shared/lib/display";
import { OperationError } from "./OperationError";

const badgeKeys = new Set([
  "status",
  "state",
  "direction",
  "verification_status",
  "demand_type",
]);

export function RecordTable<T extends object>({
  query,
  basePath,
  title,
  description,
  columns,
  keyField,
  addLabel,
  filters,
}: {
  query: UseQueryResult<Page<T>, Error>;
  basePath: string;
  title: string;
  description: string;
  columns: readonly (keyof T & string)[];
  keyField: keyof T;
  addLabel?: string;
  filters?: ReactNode;
}) {
  const { params, page, setFilter, search } = useListFilters();
  const rows = query.data?.rows ?? [];
  const total = query.data?.total ?? 0;
  const linkTo = (id: string) => ({
    pathname: `${basePath}/${encodeURIComponent(id)}`,
    search,
  });
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {addLabel && (
          <Link className={buttonVariants()} to={linkTo("new")}>
            <Plus />
            {addLabel}
          </Link>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form
          key={params.search}
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get("search");
            if (typeof value === "string" && value.trim() !== params.search)
              setFilter("search", value.trim().slice(0, 200));
            else void query.refetch();
          }}
        >
          <div className="relative w-full max-w-sm">
            <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
            <Input
              name="search"
              aria-label={`Search ${title}`}
              className="pl-9"
              placeholder={`Search ${title.toLowerCase()}`}
              defaultValue={params.search}
              maxLength={200}
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Refresh"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <RefreshCw />
          </Button>
        </form>
        {filters}
        <OperationError message={query.error?.message} />
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column}>{label(column)}</TableHead>
                ))}
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={String(row[keyField])}>
                  {columns.map((column) => (
                    <TableCell key={column} className="max-w-72">
                      <div className="truncate" title={display(row[column])}>
                        {badgeKeys.has(column) && row[column] ? (
                          <Badge variant="outline">
                            {label(String(row[column]))}
                          </Badge>
                        ) : (
                          display(row[column])
                        )}
                      </div>
                    </TableCell>
                  ))}
                  <TableCell>
                    <Link
                      className={buttonVariants({
                        variant: "ghost",
                        size: "sm",
                      })}
                      to={linkTo(String(row[keyField]))}
                    >
                      Open
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
              {!rows.length && (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + 1}
                    className="py-12 text-center text-muted-foreground"
                  >
                    {query.isPending
                      ? "Loading records…"
                      : query.isError
                        ? "Unable to load records."
                        : "No matching records."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {total
              ? `${Math.min(params.offset + 1, total)}–${Math.min(params.offset + PAGE_SIZE, total)} of ${total}`
              : "0 records"}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous page"
              disabled={page === 1}
              onClick={() => setFilter("page", String(page - 1))}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next page"
              disabled={params.offset + PAGE_SIZE >= total}
              onClick={() => setFilter("page", String(page + 1))}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
