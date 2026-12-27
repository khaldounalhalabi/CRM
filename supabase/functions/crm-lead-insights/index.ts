import { serveCrm } from "../_shared/serveCrm.ts";
import { leadPipeline } from "../_shared/leadPipeline.ts";
import { leadDossier } from "../_shared/leadDossier.ts";
import { recordId } from "../_shared/recordId.ts";
import { reject } from "../_shared/reject.ts";

serveCrm((tx, body) => {
  if (body.action === "list") return leadPipeline(tx, body);
  if (body.action === "get") return leadDossier(tx, recordId(body.id));
  return reject("Unknown lead insight action.");
});
