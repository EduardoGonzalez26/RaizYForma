import { io } from "next/cache";
import { getHealthPayload } from "@/lib/health";

export async function GET() {
  await io();

  return Response.json(getHealthPayload());
}
