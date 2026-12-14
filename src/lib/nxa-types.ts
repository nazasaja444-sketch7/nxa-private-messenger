// Domain types. They mirror the tables in docs/supabase-schema.sql so the
// local store can be swapped for Supabase without touching the UI.
export type User = {
  id: string;
  username: string;
  name: string;
  about: string;
  avatar?: string; // data URL or https URL
  online: boolean;
  lastSeen: number;
  isAdmin: boolean;
  createdAt: number;
};

export type Conversation = {
  id: string;
  type: "direct" | "group";
  name?: string;
  description?: string;
  avatar?: string;
  memberIds: string[];
  createdBy: string;
  createdAt: number;
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  text?: string;
  image?: string;
  createdAt: number;
  deliveredTo: string[];
  readBy: string[];
};

export type InviteCode = {
  code: string;
  createdBy: string;
  createdAt: number;
  maxUses: number;
  uses: number;
  revoked: boolean;
};

export type MessageStatus = "sent" | "delivered" | "read";

export type NxaState = {
  users: User[];
  conversations: Conversation[];
  messages: Message[];
  invites: InviteCode[];
  currentUserId: string | null;
  theme: "dark" | "light";
};
