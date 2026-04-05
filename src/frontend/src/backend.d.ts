import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Entity {
    name: string;
    address: string;
    entityType: string;
    mobile: string;
    ownerMobile: string;
    subEntities: Array<Entity>;
}
export interface UserProfile {
    password: string;
    mobileNumber: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addOrUpdateEntity(entity: Entity): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteEntity(mobile: string): Promise<void>;
    getAllCustomers(): Promise<Array<Entity>>;
    getAllUsers(): Promise<Array<[Principal, UserProfile]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEntitiesByType(entityType: string, ownerMobile: string): Promise<Array<Entity>>;
    getEntity(mobile: string): Promise<Entity>;
    getOwnerCustomers(ownerMobile: string): Promise<Array<Entity>>;
    getUserCount(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerUser(mobileNumber: string, password: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
