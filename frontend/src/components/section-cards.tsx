import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BriefcaseBusiness, Building2, Clock3, Handshake } from "lucide-react";
export function SectionCards({ counts }: { counts: Record<string, number> }) {
  const cards = [
    ["Total leads", "leads", BriefcaseBusiness],
    ["Companies", "companies", Building2],
    ["Active opportunities", "active", Handshake],
    ["Follow-ups due", "due_followups", Clock3],
  ] as const;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([name, key, Icon]) => (
        <Card
          key={key}
          className="bg-linear-to-t from-primary/5 to-card shadow-xs"
        >
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>{name}</CardDescription>
              <Icon className="size-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {counts[key] ?? "—"}
            </CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
