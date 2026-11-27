// Abhi ke trending topics (Google Trends) -> funny chats -> Trending section
// Local test: http://localhost:3000/api/factory/trending?dry=1
import { factoryHandler } from "@/lib/factoryRoute";

export const maxDuration = 300;

export const GET = factoryHandler("trending");
