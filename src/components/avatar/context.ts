import type { InjectionKey } from "vue";

export type AvatarSize = "sm" | "default" | "lg" | "xl";

/** The size an `AvatarGroup` gives the avatars in it that set none of their own. */
export const AVATAR_GROUP_SIZE: InjectionKey<() => AvatarSize> = Symbol("avatar-group-size");

/** The circle and its letters at each size: 20, 28, 40 and 48 px. */
export const AVATAR_SIZES: Record<AvatarSize, string> = {
    sm: "size-5 text-3xs",
    default: "size-7 text-2xs",
    lg: "size-10 text-sm",
    xl: "size-12 text-base",
};
