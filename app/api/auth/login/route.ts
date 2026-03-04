import { NextResponse } from "next/server";
import { authRepository } from "@/lib/provider-repo";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = authRepository.login({ email: String(body.email || ""), password: String(body.password || "") });
    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unable to login" }, { status: 401 });
  }
}
