import { serveCrm } from "../_shared/serveCrm.ts";
import { updateLead } from "../_shared/updateLead.ts";
import { recordId } from "../_shared/recordId.ts";

serveCrm((tx, body, actor) =>
  updateLead(tx, recordId(body.id), body.values, actor),
);
