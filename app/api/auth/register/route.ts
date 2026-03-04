import { NextResponse } from "next/server";
import { authRepository } from "@/lib/provider-repo";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = authRepository.register({
      fullName: String(body.fullName || ""),
      email: String(body.email || ""),
      password: String(body.password || ""),
      role: body.role === "provider" ? "provider" : "user"
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unable to register" }, { status: 400 });
  }
}
