const {loadEnvConfig}=require('@next/env');loadEnvConfig(process.cwd());
const {PrismaClient}=require('@prisma/client');
const p=new PrismaClient();
(async()=>{
  const users=await p.user.findMany({where:{organizationId:'test-org-maison'},select:{id:true,name:true,role:true,email:true,memberStatus:true}});
  console.log('users in org',users.length);
  users.forEach(u=>console.log(u.role,u.memberStatus,u.name,u.email));
  await p.$disconnect();
})()
