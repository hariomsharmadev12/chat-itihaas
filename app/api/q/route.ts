// 📡 Background wale "padhne" ke kaam (translate, search, comments, activity...).
// Ye Server Actions ki jagah normal fetch se chalte hain, kyunki Next.js mein chalta hua
// Server Action page badalna (navigation) rok deta hai. Lambi AI translation ke time
// tab pe click "atak" jaata tha. Ab ye peeche chalte hain, click turant hota hai.
import type { NextRequest } from "next/server";
import { activityLatest, getComments, loadCollab, myFollowing, search, translateNow } from "@/app/actions";

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const fn = p.get("fn");
  const json = (data: unknown) => Response.json(data, { headers: { "Cache-Control": "no-store" } });
  switch (fn) {
    case "translate":
      return json(await translateNow(p.get("slug") ?? "", p.get("lang") === "hd" ? "hd" : "en"));
    case "search":
      return json(await search(p.get("q") ?? ""));
    case "comments":
      return json(await getComments(p.get("slug") ?? ""));
    case "activity":
      return json(await activityLatest());
    case "following":
      return json(await myFollowing());
    case "collab":
      return json(await loadCollab(p.get("id") ?? ""));
    default:
      return json({ error: "unknown" });
  }
}
