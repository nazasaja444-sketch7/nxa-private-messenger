import type { NxaState } from "./nxa-types";

// Demo data used until the Supabase adapter is connected.
export function createSeed(now: number): NxaState {
  const m = 60000;
  const users = [
    { id: "u-owner", username: "owner", name: "NXA Owner", about: "Building something private.", online: true, lastSeen: now, isAdmin: true, createdAt: now - 90 * 86400000 },
    { id: "u-amara", username: "amara", name: "Amara Okafor", about: "Design is how it works.", online: true, lastSeen: now, isAdmin: false, createdAt: now - 60 * 86400000 },
    { id: "u-leo", username: "leo", name: "Léo Martin", about: "At the gym 🏋️", online: false, lastSeen: now - 42 * m, isAdmin: false, createdAt: now - 50 * 86400000 },
    { id: "u-sofia", username: "sofia", name: "Sofia Reyes", about: "Available", online: true, lastSeen: now, isAdmin: false, createdAt: now - 40 * 86400000 },
    { id: "u-kenji", username: "kenji", name: "Kenji Tanaka", about: "Tokyo ↔ Bangkok", online: false, lastSeen: now - 26 * 60 * m, isAdmin: false, createdAt: now - 30 * 86400000 },
    { id: "u-noah", username: "noah", name: "Noah Weber", about: "Busy", online: false, lastSeen: now - 3 * 60 * m, isAdmin: false, createdAt: now - 20 * 86400000 },
  ];
  const all = users.map((u) => u.id);
  const msg = (id: string, c: string, s: string, text: string, ago: number, read = true) => ({
    id, conversationId: c, senderId: s, text, createdAt: now - ago * m,
    deliveredTo: all.filter((x) => x !== s), readBy: read ? all.filter((x) => x !== s) : [],
  });
  return {
    currentUserId: null,
    theme: "dark",
    users,
    conversations: [
      { id: "c-amara", type: "direct", memberIds: ["u-owner", "u-amara"], createdBy: "u-owner", createdAt: now - 10 * 86400000 },
      { id: "c-leo", type: "direct", memberIds: ["u-owner", "u-leo"], createdBy: "u-leo", createdAt: now - 9 * 86400000 },
      { id: "c-sofia", type: "direct", memberIds: ["u-owner", "u-sofia"], createdBy: "u-owner", createdAt: now - 8 * 86400000 },
      { id: "c-kenji", type: "direct", memberIds: ["u-owner", "u-kenji"], createdBy: "u-kenji", createdAt: now - 7 * 86400000 },
      { id: "g-core", type: "group", name: "NXA Core Team", description: "Product, design and launch.", memberIds: ["u-owner", "u-amara", "u-leo", "u-sofia"], createdBy: "u-owner", createdAt: now - 6 * 86400000 },
      { id: "g-weekend", type: "group", name: "Weekend Plans", description: "Who's in?", memberIds: ["u-owner", "u-kenji", "u-noah", "u-sofia"], createdBy: "u-kenji", createdAt: now - 5 * 86400000 },
    ],
    messages: [
      msg("m1", "c-amara", "u-owner", "Did you see the new onboarding flow?", 95),
      msg("m2", "c-amara", "u-amara", "Yes! The invite step feels so clean.", 90),
      msg("m3", "c-amara", "u-amara", "Sending you the final icon set tonight ✨", 4, false),
      msg("m4", "c-leo", "u-leo", "Coffee tomorrow at 9?", 60 * 20),
      msg("m5", "c-leo", "u-owner", "Perfect, see you there.", 60 * 19),
      msg("m6", "c-sofia", "u-owner", "Can you review the privacy copy?", 180),
      msg("m7", "c-sofia", "u-sofia", "On it — give me 10 minutes.", 170),
      msg("m8", "c-kenji", "u-kenji", "Landed in Bangkok 🛬", 60 * 30),
      msg("m9", "g-core", "u-leo", "Launch checklist is in the doc.", 45),
      msg("m10", "g-core", "u-sofia", "Great, I'll handle the announcement.", 30),
      msg("m11", "g-core", "u-amara", "Final screens look premium 🔥", 12, false),
      msg("m12", "g-weekend", "u-kenji", "Rooftop dinner Saturday?", 60 * 5),
      msg("m13", "g-weekend", "u-noah", "Count me in", 60 * 4, false),
    ],
    invites: [
      { code: "NXA-WELCOME", createdBy: "u-owner", createdAt: now - 5 * 86400000, maxUses: 25, uses: 5, revoked: false },
    ],
  };
}
