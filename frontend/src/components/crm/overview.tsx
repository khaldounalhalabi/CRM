import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionCards } from "@/components/section-cards";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { crm, display, label, type Row } from "@/lib/crm";
type OverviewData = {
  counts: Record<string, number>;
  pipeline: { status: string; count: number }[];
  recent: Row[];
  runs: Row[];
  queue: Row[];
  metrics: Row[];
  zone: string;
};
export function Overview({ onLead }: { onLead: (id: string) => void }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    crm<OverviewData>({ action: "overview" })
      .then((d) => {
        if (active) setData(d);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  if (error)
    return (
      <Card>
        <CardContent className="py-6 text-destructive">{error}</CardContent>
      </Card>
    );
  if (!data)
    return (
      <p className="text-sm text-muted-foreground">Loading CRM overview…</p>
    );
  const total = data.counts.leads || 1;
  return (
    <div className="space-y-5">
      <SectionCards counts={data.counts} />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Lead pipeline</CardTitle>
            <CardDescription>
              Distribution across current stages
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.pipeline.map((p) => (
              <div
                key={p.status}
                className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 text-sm"
              >
                <span className="truncate">{label(p.status)}</span>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: (100 * p.count) / total + "%" }}
                  />
                </div>
                <span className="text-right tabular-nums">{p.count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Workflow health</CardTitle>
            <CardDescription>Latest recorded runs</CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            {data.runs.map((r) => (
              <div
                key={String(r.task_name)}
                className="space-y-1 py-3 first:pt-0"
              >
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{String(r.task_name)}</span>
                  <Badge
                    variant={r.status === "failed" ? "destructive" : "outline"}
                  >
                    {label(String(r.status))}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {display(r.started_at)} · {display(r.evidence)}
                </p>
              </div>
            ))}
            {!data.runs.length && (
              <p className="text-sm text-muted-foreground">No recorded runs.</p>
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Weekly acquisition activity</CardTitle>
          <CardDescription>Current week · {data.zone}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Metric</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Count</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.metrics.map((m, i) => (
                <TableRow key={i}>
                  <TableCell>{display(m.metric)}</TableCell>
                  <TableCell>{display(m.channel)}</TableCell>
                  <TableCell>{display(m.count)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="mt-3 text-xs text-muted-foreground">
            Human-reply classifications require an approved mapping.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Action queue</CardTitle>
          <CardDescription>
            Qualified opportunities and eligible proposed follow-ups.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {["Opportunity", "Company", "Status", "Next action", "Due"].map(
                  (x) => (
                    <TableHead key={x}>{x}</TableHead>
                  ),
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.queue.map((r) => (
                <TableRow key={String(r.id)}>
                  <TableCell>
                    <button
                      className="text-left font-medium hover:underline"
                      onClick={() => onLead(String(r.id))}
                    >
                      {display(r.title)}
                    </button>
                  </TableCell>
                  <TableCell>{display(r.company)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{label(String(r.status))}</Badge>
                  </TableCell>
                  <TableCell className="max-w-72 truncate">
                    {display(r.next_action)}
                  </TableCell>
                  <TableCell>{display(r.due_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Recently updated leads</CardTitle>
          <CardDescription>Open a lead to review its dossier.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {["Opportunity", "Company", "Status", "Fit", "Updated"].map(
                  (x) => (
                    <TableHead key={x}>{x}</TableHead>
                  ),
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.recent.map((r) => (
                <TableRow key={String(r.id)}>
                  <TableCell>
                    <button
                      className="text-left font-medium hover:underline"
                      onClick={() => onLead(String(r.id))}
                    >
                      {display(r.title)}
                    </button>
                  </TableCell>
                  <TableCell>{display(r.company)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{label(String(r.status))}</Badge>
                  </TableCell>
                  <TableCell>{display(r.fit_score)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {display(r.updated_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
