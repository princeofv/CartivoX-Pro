import { getCurrentUser } from "@/lib/auth";
import { apiError, apiResponse } from "@/lib/utils";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Not authenticated", 401);
    }
    return apiResponse({ user });
  } catch {
    return apiError("Internal server error", 500);
  }
}
