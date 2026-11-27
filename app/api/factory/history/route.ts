// Roz: aaj ki tareekh pe itihaas ke kisse -> funny chats
// Local test: http://localhost:3000/api/factory/history?dry=1
import { factoryHandler } from "@/lib/factoryRoute";

export const maxDuration = 300; // Vercel free plan ki max limit

export const GET = factoryHandler("history");
