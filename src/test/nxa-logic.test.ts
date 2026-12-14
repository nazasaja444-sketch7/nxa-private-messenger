import { describe, expect, it } from "vitest";
import { isInviteUsable, messageStatus, unreadCount } from "@/lib/nxa-logic";
import type { Conversation, InviteCode, Message } from "@/lib/nxa-types";

const conv: Conversation = { id: "c", type: "group", memberIds: ["a", "b", "c"], createdBy: "a", createdAt: 0 };
const msg = (p: Partial<Message>): Message => ({ id: "m", conversationId: "c", senderId: "a", createdAt: 0, deliveredTo: [], readBy: [], ...p });

describe("invite codes", () => {
  const inv: InviteCode[] = [
    { code: "NXA-OK", createdBy: "a", createdAt: 0, maxUses: 2, uses: 1, revoked: false },
    { code: "NXA-FULL", createdBy: "a", createdAt: 0, maxUses: 1, uses: 1, revoked: false },
    { code: "NXA-OFF", createdBy: "a", createdAt: 0, maxUses: 5, uses: 0, revoked: true },
  ];
  it("accepts a valid code, case-insensitive", () => expect(isInviteUsable(inv, "nxa-ok")).toBe(true));
  it("rejects used-up, revoked and unknown codes", () => {
    expect(isInviteUsable(inv, "NXA-FULL")).toBe(false);
    expect(isInviteUsable(inv, "NXA-OFF")).toBe(false);
    expect(isInviteUsable(inv, "NOPE")).toBe(false);
  });
});

describe("read receipts", () => {
  it("is read only when every other member read it", () => {
    expect(messageStatus(msg({ deliveredTo: ["b", "c"], readBy: ["b"] }), conv)).toBe("delivered");
    expect(messageStatus(msg({ deliveredTo: ["b", "c"], readBy: ["b", "c"] }), conv)).toBe("read");
    expect(messageStatus(msg({ deliveredTo: ["b"] }), conv)).toBe("sent");
  });
  it("counts unread incoming messages only", () => {
    const ms = [msg({ id: "1", senderId: "b" }), msg({ id: "2", senderId: "b", readBy: ["a"] }), msg({ id: "3", senderId: "a" })];
    expect(unreadCount(ms, "c", "a")).toBe(1);
  });
});
