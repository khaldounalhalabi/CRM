import { serveCrm } from "../_shared/serveCrm.ts";
import { changeFollowUp } from "../_shared/changeFollowUp.ts";
import { recordId } from "../_shared/recordId.ts";

serveCrm((tx, body, actor) =>
  changeFollowUp(tx, recordId(body.id), body.values, actor),
);
