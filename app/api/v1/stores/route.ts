import { NextResponse } from "next/server";
import { mockStores } from "@/app/api/v1/_mock-db";

export async function GET() {
  return NextResponse.json(mockStores);
}
