import { createContext } from "react";
import type { AuthState } from "./AuthState";
export const authContext = createContext<AuthState | null>(null);
