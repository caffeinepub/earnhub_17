import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export interface Activity {
    timestamp: Time;
    details: RecentActivity;
}
export type Time = bigint;
export type RecentActivity = {
    __kind__: "taskCompletion";
    taskCompletion: {
        reward: bigint;
        taskId: bigint;
    };
} | {
    __kind__: "payout";
    payout: {
        status: Variant_pending_approved_rejected;
        payoutId: bigint;
        amount: bigint;
    };
};
export type TaskId = bigint;
export interface Task {
    id: bigint;
    reward: bigint;
    title: string;
    description: string;
    category: string;
    estimatedTime: bigint;
}
export interface PayoutRequest {
    id: bigint;
    status: Variant_pending_approved_rejected;
    userId: UserId;
    createdAt: Time;
    amount: bigint;
}
export interface UserProfile {
    referralCode: string;
    completedTasks: bigint;
    userId: UserId;
    earnings: bigint;
    activeReferrals: bigint;
    pendingBalance: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_pending_approved_rejected {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    completeTask(taskId: TaskId): Promise<void>;
    createTask(task: Task): Promise<TaskId>;
    getAllTasks(): Promise<Array<Task>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getCallerUserProfile(): Promise<UserProfile>;
    getCallerUserRole(): Promise<UserRole>;
    getPayoutStatus(requestId: bigint): Promise<PayoutRequest>;
    getRecentActivity(userId: Principal, limit: bigint | null): Promise<Array<Activity>>;
    getReferralCode(): Promise<string>;
    getTask(taskId: TaskId): Promise<Task>;
    getUserProfile(user: Principal): Promise<UserProfile>;
    isCallerAdmin(): Promise<boolean>;
    requestPayout(amount: bigint): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
