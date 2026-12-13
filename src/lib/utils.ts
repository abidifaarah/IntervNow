import { auth, currentUser } from "@clerk/nextjs/server";

export async function getUserInfo() {
  try {
    const { sessionClaims } = await auth(); // No await here - auth() is synchronous
    const user = await currentUser();
    
    if (!user) {
      return { role: undefined, currentUserId: undefined };
    }

    return {
      role: user.publicMetadata?.role as string,
      currentUserId: user.id
    };
  } catch (error) {
    console.error("Error getting user info:", error);
    return { role: undefined, currentUserId: undefined };
  }
}

