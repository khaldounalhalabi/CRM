import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";
import { isPublishableKey } from "./src/shared/config/isPublishableKey.ts";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, "VITE_");
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (key && !isPublishableKey(key))
    throw new Error(
      "Only a Supabase publishable or legacy anon key may be bundled.",
    );
  if (
    process.env.VERCEL_ENV === "production" &&
    (!key ||
      !env.VITE_SUPABASE_URL ||
      !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(env.VITE_SUPABASE_URL))
  ) {
    throw new Error(
      "Configure the production Supabase URL and publishable key in Vercel.",
    );
  }
  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "supabase", test: /node_modules[\\/]@supabase[\\/]/ },
              { name: "router", test: /node_modules[\\/]react-router[\\/]/ },
              { name: "validation", test: /node_modules[\\/]zod[\\/]/ },
            ],
          },
        },
      },
    },
    server: { host: "127.0.0.1", port: 5173, strictPort: true },
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
  };
});
