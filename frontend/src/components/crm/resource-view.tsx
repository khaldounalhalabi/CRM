import { useEffect, useState, useMemo, type FormEvent } from "react";
import {
  Plus,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { crm, display, label, type Resource, type Row } from "@/lib/crm";
import { resources, type Field } from "./resources";
const keyOf = (table: Resource, row: Row) =>
  String(
    row[
      table === "settings"
        ? "key"
        : table === "suppression_list"
          ? "email"
          : "id"
    ],
  );
const badgeKeys = new Set([
  "status",
  "state",
  "direction",
  "verification_status",
  "demand_type",
]);
const inputClass =
  "w-full rounded-lg border border-input bg-background px-2.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
type Detail = {
  row: Row;
  company?: Row;
  contacts?: Row[];
  notes?: Row[];
  messages?: Row[];
  followups?: Row[];
  activities?: Row[];
};
function RecordForm({
  fields,
  row,
  companies,
  onSubmit,
  busy,
}: {
  fields: Field[];
  row: Row;
  companies: Row[];
  onSubmit: (v: Row) => void;
  busy: boolean;
}) {
  const [values, setValues] = useState<Row>(() =>
    Object.fromEntries(
      fields.map((f) => [
        f.key,
        row[f.key] ?? (f.type === "select" ? (f.options?.[0] ?? "") : ""),
      ]),
    ),
  );
  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit(
      Object.fromEntries(
        fields.map((f) => [
          f.key,
          values[f.key] === ""
            ? null
            : f.type === "number" && values[f.key] !== null
              ? Number(values[f.key])
              : values[f.key],
        ]),
      ),
    );
  }
  return (
    <form className="space-y-4" onSubmit={submit}>
      {fields.map((f) => (
        <label key={f.key} className="block space-y-1.5">
          <span className="text-sm font-medium">
            {f.label ?? label(f.key)}
            {f.required ? " *" : ""}
          </span>
          {f.type === "textarea" ? (
            <textarea
              className={inputClass}
              rows={3}
              value={String(values[f.key] ?? "")}
              required={f.required}
              onChange={(e) =>
                setValues((v) => ({ ...v, [f.key]: e.target.value }))
              }
            />
          ) : f.type === "select" || f.type === "company" ? (
            <select
              className={inputClass}
              value={String(values[f.key] ?? "")}
              required={f.required}
              onChange={(e) =>
                setValues((v) => ({ ...v, [f.key]: e.target.value }))
              }
            >
              <option value="">Select…</option>
              {f.type === "company"
                ? companies.map((c) => (
                    <option key={String(c.id)} value={String(c.id)}>
                      {display(c.name)} ({display(c.domain)})
                    </option>
                  ))
                : f.options?.map((o) => (
                    <option key={o} value={o}>
                      {label(o)}
                    </option>
                  ))}
            </select>
          ) : (
            <Input
              type={f.type ?? "text"}
              min={f.type === "number" ? 0 : undefined}
              max={f.type === "number" ? 100 : undefined}
              required={f.required}
              value={String(values[f.key] ?? "")}
              onChange={(e) =>
                setValues((v) => ({ ...v, [f.key]: e.target.value }))
              }
            />
          )}
        </label>
      ))}
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save record"}
      </Button>
    </form>
  );
}
function ReadRecord({ row }: { row: Row }) {
  return (
    <dl className="grid gap-3">
      {Object.entries(row).map(([k, v]) => (
        <div key={k} className="border-b pb-2">
          <dt className="text-xs font-medium text-muted-foreground">
            {label(k)}
          </dt>
          <dd className="mt-1 whitespace-pre-wrap break-words text-sm">
            {display(v)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
function Related({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">
        {title} <Badge variant="secondary">{rows.length}</Badge>
      </h3>
      {rows.map((r, i) => (
        <details key={String(r.id ?? i)} className="rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-medium">
            {display(
              r.subject ??
                r.name ??
                r.note_type ??
                r.event_type ??
                r.state ??
                r.email ??
                r.id,
            )}
          </summary>
          <div className="mt-3">
            <ReadRecord row={r} />
          </div>
        </details>
      ))}
    </div>
  );
}
export function ResourceView({
  table,
  initialId,
  onOpenLead,
}: {
  table: Resource;
  initialId?: string;
  onOpenLead: (id: string) => void;
}) {
  const cfg = resources[table];
  const [scope, setScope] = useState("all");
  const [leadStatus, setLeadStatus] = useState("");
  const [channel, setChannel] = useState("");
  const [channels, setChannels] = useState<string[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(Boolean(initialId));
  const [selected, setSelected] = useState<string | null>(initialId ?? null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [companies, setCompanies] = useState<Row[]>([]);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    let active = true;
    crm<{ rows: Row[]; total: number; channels?: string[] }>({
      action: "list",
      table,
      search: query,
      offset,
      scope,
      status: leadStatus,
      channel,
    })
      .then((r) => {
        if (active) {
          setRows(r.rows);
          setTotal(r.total);
          setChannels(r.channels ?? []);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [table, query, offset, refresh, scope, leadStatus, channel]);
  useEffect(() => {
    if (!open || !selected) return;
    let active = true;
    crm<Detail>({ action: "get", table, id: selected })
      .then((r) => {
        if (active) setDetail(r);
      })
      .catch((e) => {
        if (active) setDetailError(e.message);
      });
    return () => {
      active = false;
    };
  }, [open, selected, table, refresh]);
  useEffect(() => {
    if (!open || !cfg.fields?.some((f) => f.type === "company")) return;
    let active = true;
    const fetchCompanies = async () => {
      const result: Row[] = [];
      let off = 0;
      let totalCount = Infinity;
      while (off < totalCount) {
        const r = await crm<{ rows: Row[]; total: number }>({
          action: "list",
          table: "companies",
          offset: off,
        });
        result.push(...r.rows);
        totalCount = r.total;
        off += 50;
      }
      if (active) setCompanies(result);
    };
    fetchCompanies().catch((e) => {
      if (active) setDetailError(e.message);
    });
    return () => {
      active = false;
    };
  }, [open, cfg.fields]);
  const fields = useMemo(
    () => cfg.fields?.filter((f) => selected || f.key !== "status") ?? [],
    [cfg.fields, selected],
  );
  const current = detail?.row ?? {};
  const openRow = (id: string) => {
    setSelected(id);
    setOpen(true);
    setDetail(null);
    setEditing(false);
    setDetailError("");
  };
  const add = () => {
    setSelected(null);
    setDetail({ row: {} });
    setEditing(true);
    setOpen(true);
    setDetailError("");
  };
  async function save(values: Row) {
    setBusy(true);
    setDetailError("");
    try {
      const result = await crm<{ row: Row }>({
        action: "save",
        table,
        id: selected,
        values,
      });
      setSelected(keyOf(table, result.row));
      setEditing(false);
      setRefresh((r) => r + 1);
      setDetail({ row: result.row });
    } catch (e) {
      setDetailError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }
  async function addNote(e: FormEvent) {
    e.preventDefault();
    if (!selected || !note.trim()) return;
    setBusy(true);
    try {
      await crm({
        action: "save",
        table: "lead_notes",
        values: { lead_id: selected, note_type: "conversation", content: note },
      });
      setNote("");
      setRefresh((r) => r + 1);
    } catch (e) {
      setDetailError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>{cfg.title}</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {cfg.description}
              </p>
            </div>
            {cfg.create && (
              <Button onClick={add}>
                <Plus /> Add{" "}
                {table === "suppression_list"
                  ? "suppression"
                  : table === "companies"
                    ? "company"
                    : table === "contacts"
                      ? "contact"
                      : "lead"}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setLoading(true);
              setOffset(0);
              setQuery(search);
              setRefresh((r) => r + 1);
            }}
          >
            <div className="relative w-full max-w-sm">
              <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder={"Search " + cfg.title.toLowerCase()}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button variant="outline" type="submit">
              Search
            </Button>
            <Button
              aria-label="Refresh"
              variant="ghost"
              type="button"
              size="icon"
              onClick={() => {
                setLoading(true);
                setRefresh((r) => r + 1);
              }}
            >
              <RefreshCw />
            </Button>
          </form>
          {table === "leads" && (
            <div className="flex flex-wrap gap-2">
              <select
                className={inputClass + " max-w-36"}
                aria-label="Pipeline scope"
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value);
                  setOffset(0);
                }}
              >
                {["all", "active", "closed"].map((x) => (
                  <option key={x} value={x}>
                    {label(x)}
                  </option>
                ))}
              </select>
              <select
                className={inputClass + " max-w-48"}
                aria-label="Lead status"
                value={leadStatus}
                onChange={(e) => {
                  setLeadStatus(e.target.value);
                  setOffset(0);
                }}
              >
                <option value="">All statuses</option>
                {cfg.fields
                  ?.find((f) => f.key === "status")
                  ?.options?.map((x) => (
                    <option key={x} value={x}>
                      {label(x)}
                    </option>
                  ))}
              </select>
              <select
                className={inputClass + " max-w-56"}
                aria-label="Discovery channel"
                value={channel}
                onChange={(e) => {
                  setChannel(e.target.value);
                  setOffset(0);
                }}
              >
                <option value="">All discovery channels</option>
                {channels.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </div>
          )}
          {error ? (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {cfg.columns.map((c) => (
                      <TableHead key={c}>{label(c)}</TableHead>
                    ))}
                    <TableHead className="w-16"> </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={keyOf(table, row)}>
                      {cfg.columns.map((c) => (
                        <TableCell key={c} className="max-w-72">
                          <div className="truncate" title={display(row[c])}>
                            {badgeKeys.has(c) && row[c] ? (
                              <Badge variant="outline">
                                {label(String(row[c]))}
                              </Badge>
                            ) : (
                              display(row[c])
                            )}
                          </div>
                        </TableCell>
                      ))}
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openRow(keyOf(table, row))}
                        >
                          Open
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!rows.length && (
                    <TableRow>
                      <TableCell
                        colSpan={cfg.columns.length + 1}
                        className="py-12 text-center text-muted-foreground"
                      >
                        {loading ? "Loading records…" : "No matching records."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {total
                ? `${offset + 1}–${Math.min(offset + 50, total)} of ${total}`
                : "0 records"}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={offset === 0}
                onClick={() => {
                  setLoading(true);
                  setOffset((o) => o - 50);
                }}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={offset + 50 >= total}
                onClick={() => {
                  setLoading(true);
                  setOffset((o) => o + 50);
                }}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <Sheet
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) {
            setDetail(null);
            setDetailError("");
          }
        }}
      >
        <SheetContent className="w-full sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>
              {selected
                ? display(
                    current.title ??
                      current.name ??
                      current.subject ??
                      current.email ??
                      current.task_name ??
                      cfg.title,
                  )
                : "New record"}
            </SheetTitle>
            <SheetDescription>{cfg.title} · Local record</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-5">
            {detailError && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              >
                {detailError}
              </p>
            )}
            {!detail ? (
              <p className="text-muted-foreground">Loading record…</p>
            ) : editing ? (
              <RecordForm
                key={`${selected ?? "new"}-${refresh}`}
                fields={fields}
                row={current}
                companies={companies}
                onSubmit={save}
                busy={busy}
              />
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {cfg.fields &&
                    !cfg.appendOnly &&
                    !(table === "follow_ups" && current.state === "sent") && (
                      <Button
                        variant="outline"
                        onClick={() => setEditing(true)}
                      >
                        Edit record
                      </Button>
                    )}
                  {table !== "leads" && typeof current.lead_id === "string" && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setOpen(false);
                        onOpenLead(String(current.lead_id));
                      }}
                    >
                      Open lead
                    </Button>
                  )}
                </div>
                <ReadRecord row={current} />
                {table === "leads" && (
                  <>
                    <Related
                      title="Company"
                      rows={detail.company ? [detail.company] : []}
                    />
                    <Related title="Contacts" rows={detail.contacts ?? []} />
                    <form className="space-y-2" onSubmit={addNote}>
                      <label className="text-sm font-medium">
                        Add conversation note
                      </label>
                      <textarea
                        className={inputClass}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={3}
                        required
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        disabled={busy || !note.trim()}
                      >
                        Add note
                      </Button>
                    </form>
                    <Related title="Notes" rows={detail.notes ?? []} />
                    <Related
                      title="Correspondence"
                      rows={detail.messages ?? []}
                    />
                    <Related title="Follow-ups" rows={detail.followups ?? []} />
                    <Related title="Activity" rows={detail.activities ?? []} />
                  </>
                )}
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
