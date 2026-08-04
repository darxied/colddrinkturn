/**
 * POST /api/login
 *
 * Simple PIN-based authentication. Each friend has a 4-digit PIN.
 * Returns the friend's name on success, which is stored in localStorage
 * on the client side for the "Mark as done" feature.
 *
 * Body: { pin: string }
 * Response: { success: boolean, name?: string, error?: string }
 */

// Hardcoded PINs — simple, no full auth needed
const PINS: Record<string, string> = {
  Amir: "1111",
  Shafee: "2222",
  Raushan: "3333",
  Shahid: "4444",
};

export async function POST(request: Request) {
  try {
    const { pin }: { pin?: string } = await request.json();

    if (!pin || pin.length !== 4) {
      return Response.json(
        { success: false, error: "Enter a 4-digit PIN" },
        { status: 400 }
      );
    }

    const friend = Object.entries(PINS).find(
      ([, stored]) => stored === pin
    )?.[0];

    if (!friend) {
      return Response.json(
        { success: false, error: "Wrong PIN. Ask the group for your PIN!" },
        { status: 401 }
      );
    }

    return Response.json({ success: true, friend });
  } catch {
    return Response.json(
      { success: false, error: "Something went wrong" },
      { status: 500 }
    );
  }
}