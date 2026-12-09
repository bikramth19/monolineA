import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorize } from "@/lib/auth";
export async function GET() {
  const auth = await authorize("dashboard.view"); if (!auth.user) return NextResponse.json({error:"Not authorised"},{status:auth.status});
  try {
    const now = new Date(); const start = new Date(now.getFullYear(), now.getMonth()-5, 1);
    const [enquiries,newEnquiries,courses,blogs,pages,media,allEnquiries,recent] = await Promise.all([
      prisma.inquiry.count(), prisma.inquiry.count({where:{status:"NEW"}}), prisma.course.count({where:{status:"PUBLISHED"}}), prisma.blog.count({where:{status:"PUBLISHED"}}), prisma.page.count(), prisma.media.count(),
      prisma.inquiry.findMany({where:{createdAt:{gte:start}},select:{createdAt:true}}),
      prisma.inquiry.findMany({take:7,orderBy:{createdAt:"desc"},select:{id:true,name:true,phone:true,type:true,status:true,courseName:true}}),
    ]);
    const months = Array.from({length:6},(_,i)=>new Date(now.getFullYear(),now.getMonth()-5+i,1));
    const labels = months.map(d=>d.toLocaleDateString("en-IN",{month:"short",year:"2-digit"}));
    const values = months.map(d=>allEnquiries.filter(e=>e.createdAt.getFullYear()===d.getFullYear()&&e.createdAt.getMonth()===d.getMonth()).length);
    const statuses = ["NEW","CONTACTED","INTERESTED","CONVERTED","CLOSED"];
    const statusCounts = await Promise.all(statuses.map(status=>prisma.inquiry.count({where:{status}})));
    const courseRows = await prisma.inquiry.groupBy({by:["courseName"],_count:{_all:true},orderBy:{_count:{courseName:"desc"}},take:6});
    return NextResponse.json({counts:{enquiries,newEnquiries,courses,blogs,pages,media},monthly:{labels,values},statuses:{labels:statuses,values:statusCounts},courseEnquiries:{labels:courseRows.map(r=>r.courseName||"General"),values:courseRows.map(r=>r._count._all)},recent});
  } catch { return NextResponse.json({error:"Unable to load dashboard data. Confirm that the database has been seeded."},{status:500}); }
}
