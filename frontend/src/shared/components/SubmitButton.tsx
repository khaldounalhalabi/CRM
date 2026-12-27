import { Button } from "@/shared/ui/button";
export function SubmitButton({
  busy,
  text = "Save record",
}: {
  busy: boolean;
  text?: string;
}) {
  return (
    <Button type="submit" disabled={busy}>
      {busy ? "Saving…" : text}
    </Button>
  );
}
