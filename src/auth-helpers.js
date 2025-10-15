import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { redirect } from "next/navigation";

// Server side auth Helper function
export async function requireSession() {
  const session = await getServerSession(authOptions);
  console.log(`[Auth Helper] Checking session for user: ${session?.user?.email}`);
  
  if (!session) {
    console.log(`[Auth Helper] No session found - redirecting to signin`);
    redirect("/auth/signin");
  }
  
  console.log(`[Auth Helper] Session found`);
  return session;
}

// Server side auth Helper function
export async function allowAdminOnly() {
  const session = await getServerSession(authOptions);
  console.log(`[Auth Helper] Checking admin access for user: ${session?.user?.email}, role: ${session?.user?.role}`);
  
  if (!session) {
    console.log(`[Auth Helper] No session found - redirecting to signin`);
    redirect("/auth/signin");
  }
  
  if (session.user?.role !== "admin") {
    console.log(`[Auth Helper] Non-admin user tried to access admin area - redirecting to access denied`);
    redirect("/access-denied");
  }
  
  console.log(`[Auth Helper] Admin access granted`);
  return session;
}

// Server side auth Helper function
export async function allowMotherOnly() {
  const session = await getServerSession(authOptions);
  console.log(`[Auth Helper] Checking access for mother: ${session?.user?.email}, role: ${session?.user?.role}`);
  
  if (!session) {
    console.log(`[Auth Helper] No session found - redirecting to signin`);
    redirect("/auth/signin");
  }
  
  if (session.user?.role !== "mother") {
    console.log(`[Auth Helper] The user with role ${session.user?.role} tried to access this restricted page/area - redirecting to access denied`);
    redirect("/access-denied");
  }
  
  console.log(`[Auth Helper] Access granted to mother`);
  return session;
}

// Server side auth Helper function
export async function allowMotherAndAnyFamilyMember() {
  const session = await getServerSession(authOptions);
  console.log(`[Auth Helper] Checking access for mother / family member: ${session?.user?.email}, role: ${session?.user?.role}`);
  
  if (!session) {
    console.log(`[Auth Helper] No session found - redirecting to signin`);
    redirect("/auth/signin");
  }
  
  if (session.user?.role !== "mother" && session.user?.role !== "family" ) {
    console.log(`[Auth Helper] The user with role ${session.user?.role} tried to access this restricted page/area - redirecting to access denied`);
    redirect("/access-denied");
  }
  
  console.log(`[Auth Helper] Access granted to user with ${session.user?.role}`);
  return session;
}