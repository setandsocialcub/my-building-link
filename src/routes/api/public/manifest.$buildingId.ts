import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { PLATFORM_COLORS, PLATFORM_NAME, publicBrandName } from "@/lib/brand-identity";

/** Public, published installation identity only; never draft or management configuration. */
export const Route = createFileRoute("/api/public/manifest/$buildingId")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const buildingId = params.buildingId.replace(/\.webmanifest$/i, "");
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(buildingId)) {
          return new Response("Invalid property", { status: 400 });
        }
        let name: string = PLATFORM_NAME;
        let short_name: string = PLATFORM_NAME;
        let theme_color: string = PLATFORM_COLORS.primary;
        let background_color: string = PLATFORM_COLORS.background;
        let icons: Array<Record<string, string>> = [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ];

        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (url && key) {
          const publicClient = createClient<Database>(url, key, {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
              fetch: (input, init) => {
                const headers = new Headers(init?.headers);
                if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
                  headers.delete("Authorization");
                }
                headers.set("apikey", key);
                return fetch(input, { ...init, headers });
              },
            },
          });
          const { data, error } = await publicClient
            .from("building_branding")
            .select("community_name,app_name,app_short_name,app_icon_url,community_icon_url,logo_url,primary_color")
            .eq("building_id", buildingId)
            .maybeSingle();
          if (error) console.error("[manifest] Published property identity unavailable", error.code);
          if (data) {
            name = publicBrandName(data.app_name || data.community_name);
            short_name = publicBrandName(data.app_short_name || data.community_name || name).slice(0, 12);
            theme_color = data.primary_color?.trim() || theme_color;
            background_color = data.primary_color?.trim() || background_color;
            const iconUrl = data.app_icon_url || data.community_icon_url || data.logo_url;
            if (iconUrl) {
              icons = [
                { src: iconUrl, sizes: "192x192", type: "image/png", purpose: "any maskable" },
                { src: iconUrl, sizes: "512x512", type: "image/png", purpose: "any maskable" },
              ];
            }
          }
        }

        return Response.json({
          name,
          short_name,
          description: `${name} — your community, connected.`,
          start_url: "/",
          scope: "/",
          display: "standalone",
          orientation: "portrait",
          theme_color,
          background_color,
          categories: ["lifestyle", "social", "productivity"],
          icons,
        }, {
          headers: {
            "Content-Type": "application/manifest+json",
            "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
          },
        });
      },
    },
  },
});
