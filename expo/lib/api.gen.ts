// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface BlockUserInput {
  userId: string;
}
export interface BlockUserOutput {
  blocked: boolean;
}
export function blockUser(input: BlockUserInput): Promise<BlockUserOutput> {
  return api.post<BlockUserOutput>(`/api/public/blocks`, input);
}

export interface DeleteMyAccountInput {
  confirm: "DELETE";
}
export interface DeleteMyAccountOutput {
  deleted: boolean;
}
export function deleteMyAccount(input: DeleteMyAccountInput): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/me` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetLinksOutput {
  site: string;
  legal: string;
  signup: string;
}
export function getLinks(): Promise<GetLinksOutput> {
  return api.get<GetLinksOutput>(`/api/public/links`);
}

export interface GetMeOutput {
  id: string;
  name: string;
  username: string | null;
  email: string | null;
  country: string | null;
  credits: number;
  giftCredits: number;
  accountLevel: string;
  preferredLanguage: string | null;
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`);
}

export interface GetUnreadOutput {
  notifications: number;
  messages: number;
}
export function getUnread(): Promise<GetUnreadOutput> {
  return api.get<GetUnreadOutput>(`/api/public/unread`);
}

export interface ListBlockedUsersOutput {
  blocked: {
    userId: string;
    name: string;
  }[];
}
export function listBlockedUsers(): Promise<ListBlockedUsersOutput> {
  return api.get<ListBlockedUsersOutput>(`/api/public/blocks`);
}

export interface ListConversationsOutput {
  conversations: {
    peerId: string;
    name: string;
    lastBody: string;
    lastAt: string;
    lastFromMe: boolean;
    unread: number;
  }[];
}
export function listConversations(): Promise<ListConversationsOutput> {
  return api.get<ListConversationsOutput>(`/api/public/conversations`);
}

export interface ListMessagesInput {
  peerId: string;
}
export interface ListMessagesOutput {
  peerName: string;
  blocked: boolean;
  messages: {
    id: string;
    fromMe: boolean;
    body: string;
    createdAt: string;
  }[];
}
export function listMessages(input: ListMessagesInput): Promise<ListMessagesOutput> {
  const { peerId, ...rest } = input;
  return api.get<ListMessagesOutput>(`/api/public/conversations/${encodeURIComponent(String(peerId))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ListNotificationsOutput {
  notifications: {
    id: string;
    kind: string;
    actorId: string | null;
    actorName: string | null;
    amount: number | null;
    read: boolean;
    createdAt: string;
  }[];
}
export function listNotifications(): Promise<ListNotificationsOutput> {
  return api.get<ListNotificationsOutput>(`/api/public/notifications`);
}

export interface MarkConversationReadInput {
  peerId: string;
}
export interface MarkConversationReadOutput {
  ok: boolean;
}
export function markConversationRead(input: MarkConversationReadInput): Promise<MarkConversationReadOutput> {
  return api.post<MarkConversationReadOutput>(`/api/public/conversation-read`, input);
}

export interface MarkNotificationsReadInput {
  /**
   * @minItems 1
   * @maxItems 100
   */
  ids: string[];
}
export interface MarkNotificationsReadOutput {
  ok: boolean;
}
export function markNotificationsRead(input: MarkNotificationsReadInput): Promise<MarkNotificationsReadOutput> {
  return api.post<MarkNotificationsReadOutput>(`/api/public/notifications`, input);
}

export interface SendMessageInput {
  peerId: string;
  body: string;
}
export interface SendMessageOutput {
  id: string;
  fromMe: boolean;
  body: string;
  createdAt: string;
}
export function sendMessage(input: SendMessageInput): Promise<SendMessageOutput> {
  const { peerId, ...rest } = input;
  return api.post<SendMessageOutput>(`/api/public/conversations/${encodeURIComponent(String(peerId))}`, rest);
}

export interface SubmitReportInput {
  kind: "user" | "problem";
  targetUserId?: string;
  details: string;
}
export interface SubmitReportOutput {
  id: string;
}
export function submitReport(input: SubmitReportInput): Promise<SubmitReportOutput> {
  return api.post<SubmitReportOutput>(`/api/public/reports`, input);
}

export interface UnblockUserInput {
  userId: string;
}
export interface UnblockUserOutput {
  blocked: boolean;
}
export function unblockUser(input: UnblockUserInput): Promise<UnblockUserOutput> {
  return api.delete<UnblockUserOutput>(`/api/public/blocks` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface UpdateMyLanguageInput {
  preferredLanguage: string;
}
export interface UpdateMyLanguageOutput {
  preferredLanguage: string;
}
export function updateMyLanguage(input: UpdateMyLanguageInput): Promise<UpdateMyLanguageOutput> {
  return api.patch<UpdateMyLanguageOutput>(`/api/public/me`, input);
}
