import { serveCrm } from "../_shared/serveCrm.ts";
import { overview } from "../_shared/overview.ts";

serveCrm((tx) => overview(tx));
