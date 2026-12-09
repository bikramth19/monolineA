import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({ name: z.string().min(2), phone: z.string().min(8), email: z.string().email().optional().or(z.literal("")), type: z.string().optional(), mode: z.string().optional(), courseName: z.string().optional(), message: z.string().optional() });
export async function POST(request: NextRequest) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please provide a valid name and phone number." }, { status: 400 });
    const body = parsed.data;
    const course = body.courseName ? await prisma.course.findFirst({ where: { title: body.courseName } }) : null;
    const inquiry = await prisma.inquiry.create({ data: { name: body.name.trim(), phone: body.phone.trim(), email: body.email || null, type: body.type || "GENERAL", mode: body.mode || null, courseId: course?.id, courseName: body.courseName || null, message: body.message || null } });
    return NextResponse.json({ success: true, id: inquiry.id });
  } catch { return NextResponse.json({ error: "We could not save your enquiry. Please call the academy directly." }, { status: 500 }); }
}
