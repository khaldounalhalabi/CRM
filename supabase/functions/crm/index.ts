import { serveCrm } from "../_shared/serveCrm.ts";
import { overview } from "../_shared/overview.ts";
import { leadPipeline } from "../_shared/leadPipeline.ts";
import { leadDossier } from "../_shared/leadDossier.ts";
import { searchRecords } from "../_shared/searchRecords.ts";
import { readRecord } from "../_shared/readRecord.ts";
import { updateLead } from "../_shared/updateLead.ts";
import { changeFollowUp } from "../_shared/changeFollowUp.ts";
import { addSuppression } from "../_shared/addSuppression.ts";
import { legacySave } from "../_shared/legacySave.ts";
import { tableFrom } from "../_shared/tableFrom.ts";
import { recordId } from "../_shared/recordId.ts";
import { reject } from "../_shared/reject.ts";

// Compatibility route for the existing deployed frontend.
serveCrm(async (tx, body, actor) => {
  if (body.action === "overview") return overview(tx);
  const table = tableFrom(body.table);
  if (body.action === "list")
    return table === "leads"
      ? leadPipeline(tx, body)
      : searchRecords(tx, table, body);
  if (body.action === "get") {
    const id = recordId(body.id);
    return table === "leads"
      ? leadDossier(tx, id)
      : { row: await readRecord(tx, table, id) };
  }
  if (body.action === "save") {
    const id = typeof body.id === "string" ? body.id : null;
    if (table === "leads" && id) return updateLead(tx, id, body.values, actor);
    if (table === "follow_ups")
      return changeFollowUp(tx, recordId(id), body.values, actor);
    if (table === "suppression_list") {
      if (id) return reject("This history is append-only.");
      return addSuppression(tx, body.values, actor);
    }
    return legacySave(tx, table, id, body.values, actor);
  }
  return reject("Unknown action.");
});
