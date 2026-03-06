import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Contact {
    owner: Principal;
    contactPrincipal: Principal;
    contactNickname: string;
}
export interface Content {
    id: string;
    title: string;
    creator: Principal;
    isPremium: boolean;
    description: string;
    likes: bigint;
    mediaPath: string;
    category: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Chat {
    participants: Array<Principal>;
    messages: Array<ChatMessage>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface ChatMessage {
    content: string;
    sender: Principal;
    timestamp: bigint;
    receiver: Principal;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface FileReference {
    hash: string;
    path: string;
}
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface SignalMessage {
    sender: Principal;
    message: string;
    receiver: Principal;
}
export interface UserProfile {
    bio: string;
    nickname: string;
    name: string;
    banner: string;
    pricing: bigint;
    phoneNumber: string;
    profilePicture: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addContact(nickname: string, contactPrincipal: Principal): Promise<void>;
    addContent(content: Content): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearSignals(): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    deleteContent(contentId: string): Promise<void>;
    dropFileReference(path: string): Promise<void>;
    getAllChats(): Promise<Array<Chat>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCanisterId(): Promise<string>;
    getChatWithUser(user: Principal): Promise<Chat | null>;
    getContacts(): Promise<Array<Contact>>;
    getContents(): Promise<Array<Content>>;
    getFileReference(path: string): Promise<FileReference>;
    getRoomParticipants(roomId: string): Promise<Array<Principal>>;
    getSignals(): Promise<Array<SignalMessage>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeAccessControl(): Promise<void>;
    initiateVideoCall(contactIdentifier: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    joinRoom(roomId: string): Promise<void>;
    leaveRoom(roomId: string): Promise<void>;
    listFileReferences(): Promise<Array<FileReference>>;
    registerFileReference(path: string, hash: string): Promise<void>;
    removeContact(nickname: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchUsersByNickname(nickname: string): Promise<Array<UserProfile>>;
    searchUsersByPhoneNumber(phoneNumber: string): Promise<Array<UserProfile>>;
    sendMessage(receiver: Principal, content: string): Promise<void>;
    sendSignalToRoom(roomId: string, message: string): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateContent(content: Content): Promise<void>;
}