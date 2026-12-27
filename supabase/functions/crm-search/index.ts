import { serveCrm } from "../_shared/serveCrm.ts";
import { searchRecords } from "../_shared/searchRecords.ts";
import { tableFrom } from "../_shared/tableFrom.ts";
import { reject } from "../_shared/reject.ts";

serveCrm((tx, body) => {
  const table = tableFrom(body.table);
  if (table === "leads")
    return reject("Use the lead pipeline for lead search.");
  return searchRecords(tx, table, body);
});
