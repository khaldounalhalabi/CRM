import { RequestError } from "./RequestError.ts";
export const reject = (message: string): never => {
  throw new RequestError(400, message);
};
