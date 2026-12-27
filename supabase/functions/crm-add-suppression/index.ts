import { serveCrm } from "../_shared/serveCrm.ts";
import { addSuppression } from "../_shared/addSuppression.ts";

serveCrm((tx, body, actor) => addSuppression(tx, body.values, actor));
