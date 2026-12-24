// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface AddStoryCommentInput {
  id: string;
  body: string;
}
export interface AddStoryCommentOutput {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  mine: boolean;
  createdAt: string;
}
export function addStoryComment(input: AddStoryCommentInput): Promise<AddStoryCommentOutput> {
  const { id, ...rest } = input;
  return api.post<AddStoryCommentOutput>(`/api/public/stories/${encodeURIComponent(String(id))}/comments`, rest);
}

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

export interface DeleteStoryInput {
  id: string;
}
export interface DeleteStoryOutput {
  deleted: boolean;
}
export function deleteStory(input: DeleteStoryInput): Promise<DeleteStoryOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteStoryOutput>(`/api/public/stories/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteStoryCommentInput {
  id: string;
  commentId: string;
}
export interface DeleteStoryCommentOutput {
  deleted: boolean;
}
export function deleteStoryComment(input: DeleteStoryCommentInput): Promise<DeleteStoryCommentOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteStoryCommentOutput>(`/api/public/stories/${encodeURIComponent(String(id))}/comments` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DiscoverMembersInput {
  search?: string;
}
export interface DiscoverMembersOutput {
  members: {
    id: string;
    name: string;
    username: string | null;
    storyTitle: string | null;
    following: boolean;
  }[];
}
export function discoverMembers(input: DiscoverMembersInput = {}): Promise<DiscoverMembersOutput> {
  return api.get<DiscoverMembersOutput>(`/api/public/members` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface FollowMemberInput {
  memberId: string;
}
export interface FollowMemberOutput {
  following: boolean;
}
export function followMember(input: FollowMemberInput): Promise<FollowMemberOutput> {
  return api.post<FollowMemberOutput>(`/api/public/follows`, input);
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

export interface GetMemberInput {
  id: string;
}
export interface GetMemberOutput {
  id: string;
  name: string;
  isMe: boolean;
  following: boolean;
  canFollow: boolean;
  blocked: boolean;
}
export function getMember(input: GetMemberInput): Promise<GetMemberOutput> {
  const { id, ...rest } = input;
  return api.get<GetMemberOutput>(`/api/public/members/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetMyProfileOutput {
  id: string;
  name: string;
  username: string | null;
  bio: string;
  country: string | null;
  countryName: string;
  preferredLanguage: string | null;
  stories: number;
  followers: number;
  following: number;
  firstName: string;
  lastName: string;
  city: string | null;
  gender: string | null;
  birthDate: string | null;
  showGender: boolean;
  showBirthDate: boolean;
  avatarPreset: string | null;
  avatarUrl: string | null;
}
export function getMyProfile(): Promise<GetMyProfileOutput> {
  return api.get<GetMyProfileOutput>(`/api/public/profile`);
}

export interface GetStoryAudioInput {
  id: string;
}
export interface GetStoryAudioOutput {
  url: string;
}
export function getStoryAudio(input: GetStoryAudioInput): Promise<GetStoryAudioOutput> {
  const { id, ...rest } = input;
  return api.get<GetStoryAudioOutput>(`/api/public/stories/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetUnreadOutput {
  notifications: number;
  messages: number;
}
export function getUnread(): Promise<GetUnreadOutput> {
  return api.get<GetUnreadOutput>(`/api/public/unread`);
}

export interface GetWalletOutput {
  credits: number;
  giftCredits: number;
  accountLevel: string;
  memberUntil: string | null;
  history: {
    id: string;
    received: boolean;
    amount: number;
    otherName: string;
    createdAt: string;
  }[];
}
export function getWallet(): Promise<GetWalletOutput> {
  return api.get<GetWalletOutput>(`/api/public/wallet`);
}

export interface LikeStoryInput {
  id: string;
}
export interface LikeStoryOutput {
  on: boolean;
}
export function likeStory(input: LikeStoryInput): Promise<LikeStoryOutput> {
  const { id, ...rest } = input;
  return api.post<LikeStoryOutput>(`/api/public/stories/${encodeURIComponent(String(id))}/like`, rest);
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

export interface ListCountriesOutput {
  countries: {
    code: string;
    name: string;
  }[];
}
export function listCountries(): Promise<ListCountriesOutput> {
  return api.get<ListCountriesOutput>(`/api/public/countries`);
}

export interface ListFollowsInput {
  kind: "followers" | "following";
}
export interface ListFollowsOutput {
  members: {
    id: string;
    name: string;
  }[];
}
export function listFollows(input: ListFollowsInput): Promise<ListFollowsOutput> {
  return api.get<ListFollowsOutput>(`/api/public/follows` + "?input=" + encodeURIComponent(JSON.stringify(input)));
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

export interface ListStoriesInput {
  sort?: "new" | "trending";
  category?: "love" | "life" | "friendship" | "negative" | "freedom" | "family" | "other";
  language?: "en" | "fr" | "it" | "ru" | "ms" | "ja" | "ar" | "es" | "pt";
  search?: string;
  authorId?: string;
  saved?: boolean;
  before?: string;
  limit?: number;
}
export interface ListStoriesOutput {
  stories: {
    id: string;
    authorId: string;
    authorName: string;
    title: string;
    description: string;
    category: string;
    language: string | null;
    seconds: number;
    likes: number;
    plays: number;
    comments: number;
    liked: boolean;
    saved: boolean;
    mine: boolean;
    shareUrl: string;
    createdAt: string;
  }[];
  nextBefore: string | null;
}
export function listStories(input: ListStoriesInput = {}): Promise<ListStoriesOutput> {
  return api.get<ListStoriesOutput>(`/api/public/stories` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListStoryCommentsInput {
  id: string;
}
export interface ListStoryCommentsOutput {
  comments: {
    id: string;
    authorId: string;
    authorName: string;
    body: string;
    mine: boolean;
    createdAt: string;
  }[];
}
export function listStoryComments(input: ListStoryCommentsInput): Promise<ListStoryCommentsOutput> {
  const { id, ...rest } = input;
  return api.get<ListStoryCommentsOutput>(`/api/public/stories/${encodeURIComponent(String(id))}/comments` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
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

export interface PublishStoryInput {
  title: string;
  description?: string;
  category: "love" | "life" | "friendship" | "negative" | "freedom" | "family" | "other";
  language?: "en" | "fr" | "it" | "ru" | "ms" | "ja" | "ar" | "es" | "pt";
  seconds: number;
  mime: string;
  audioBase64: string;
}
export interface PublishStoryOutput {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  description: string;
  category: string;
  language: string | null;
  seconds: number;
  likes: number;
  plays: number;
  comments: number;
  liked: boolean;
  saved: boolean;
  mine: boolean;
  shareUrl: string;
  createdAt: string;
}
export function publishStory(input: PublishStoryInput): Promise<PublishStoryOutput> {
  return api.post<PublishStoryOutput>(`/api/public/stories`, input);
}

export interface RecordStoryPlayInput {
  id: string;
}
export interface RecordStoryPlayOutput {
  ok: boolean;
}
export function recordStoryPlay(input: RecordStoryPlayInput): Promise<RecordStoryPlayOutput> {
  const { id, ...rest } = input;
  return api.post<RecordStoryPlayOutput>(`/api/public/stories/${encodeURIComponent(String(id))}`, rest);
}

export interface ReportStoryInput {
  id: string;
  reason: string;
}
export interface ReportStoryOutput {
  ok: boolean;
}
export function reportStory(input: ReportStoryInput): Promise<ReportStoryOutput> {
  const { id, ...rest } = input;
  return api.post<ReportStoryOutput>(`/api/public/stories/${encodeURIComponent(String(id))}/report`, rest);
}

export interface SaveStoryInput {
  id: string;
}
export interface SaveStoryOutput {
  on: boolean;
}
export function saveStory(input: SaveStoryInput): Promise<SaveStoryOutput> {
  const { id, ...rest } = input;
  return api.post<SaveStoryOutput>(`/api/public/stories/${encodeURIComponent(String(id))}/save`, rest);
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

export interface UnfollowMemberInput {
  memberId: string;
}
export interface UnfollowMemberOutput {
  following: boolean;
}
export function unfollowMember(input: UnfollowMemberInput): Promise<UnfollowMemberOutput> {
  return api.delete<UnfollowMemberOutput>(`/api/public/follows` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface UnlikeStoryInput {
  id: string;
}
export interface UnlikeStoryOutput {
  on: boolean;
}
export function unlikeStory(input: UnlikeStoryInput): Promise<UnlikeStoryOutput> {
  const { id, ...rest } = input;
  return api.delete<UnlikeStoryOutput>(`/api/public/stories/${encodeURIComponent(String(id))}/like` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface UnsaveStoryInput {
  id: string;
}
export interface UnsaveStoryOutput {
  on: boolean;
}
export function unsaveStory(input: UnsaveStoryInput): Promise<UnsaveStoryOutput> {
  const { id, ...rest } = input;
  return api.delete<UnsaveStoryOutput>(`/api/public/stories/${encodeURIComponent(String(id))}/save` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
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

export interface UpdateMyProfileInput {
  name?: string;
  bio?: string;
  country?: string;
  firstName?: string;
  lastName?: string;
  city?: string | null;
  gender?: ("female" | "male" | "other" | "prefer_not") | null;
  birthDate?: string | null;
  showGender?: boolean;
  showBirthDate?: boolean;
  avatarPreset?: string | null;
}
export interface UpdateMyProfileOutput {
  id: string;
  name: string;
  username: string | null;
  bio: string;
  country: string | null;
  countryName: string;
  preferredLanguage: string | null;
  stories: number;
  followers: number;
  following: number;
  firstName: string;
  lastName: string;
  city: string | null;
  gender: string | null;
  birthDate: string | null;
  showGender: boolean;
  showBirthDate: boolean;
  avatarPreset: string | null;
  avatarUrl: string | null;
}
export function updateMyProfile(input: UpdateMyProfileInput = {}): Promise<UpdateMyProfileOutput> {
  return api.patch<UpdateMyProfileOutput>(`/api/public/profile`, input);
}

export interface UploadMyAvatarInput {
  mime: string;
  imageBase64: string;
}
export interface UploadMyAvatarOutput {
  id: string;
  name: string;
  username: string | null;
  bio: string;
  country: string | null;
  countryName: string;
  preferredLanguage: string | null;
  stories: number;
  followers: number;
  following: number;
  firstName: string;
  lastName: string;
  city: string | null;
  gender: string | null;
  birthDate: string | null;
  showGender: boolean;
  showBirthDate: boolean;
  avatarPreset: string | null;
  avatarUrl: string | null;
}
export function uploadMyAvatar(input: UploadMyAvatarInput): Promise<UploadMyAvatarOutput> {
  return api.post<UploadMyAvatarOutput>(`/api/public/profile`, input);
}
