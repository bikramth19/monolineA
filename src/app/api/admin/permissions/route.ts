import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorize } from "@/lib/auth";
export async function GET(){const auth=await authorize("roles.view");if(!auth.user)return NextResponse.json({error:"Not authorised"},{status:auth.status});const permissions=await prisma.permission.findMany({orderBy:[{group:"asc"},{key:"asc"}]});return NextResponse.json(permissions);}
