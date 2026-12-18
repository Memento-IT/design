import type { HTMLAttributes, PropType, VNode } from "vue";
import { Comment, Fragment, defineComponent, h, provide } from "vue";
import { fillWord, useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { AVATAR_GROUP_SIZE, AVATAR_SIZES, type AvatarSize } from "./context";

// The slot's avatars, through `v-for` fragments, without comments and empty text.
function flatten (nodes: VNode[]): VNode[] {
    return nodes.flatMap(node => {
        if (node.type === Fragment && Array.isArray(node.children)) return flatten(node.children as VNode[]);
        if (node.type === Comment) return [];
        if (typeof node.children === "string" && typeof node.type === "symbol" && !node.children.trim()) return [];
        return [node];
    });
}

/**
 * People together, their avatars overlapping (a ticket's watchers, a team). Each avatar gets a
 * ring of the page's colour, so the circles stay apart; on a card, give the ring the card's
 * (`class="*:ring-card"`). `max` shows that many avatars and a grey «+3» chip for the rest, named
 * «3 more» for a screen reader (`memento.avatarMore`, «{0} more»). `size` is the avatars' (each
 * may set its own). `label` names the group as one picture (`role="img"`: «Ingrid Berg, Ola Dahl
 * and 3 more»), its avatars then silent.
 */
export default defineComponent({
    name: "AvatarGroup",
    props: {
        max: { type: Number, default: undefined },
        size: { type: String as PropType<AvatarSize>, default: "default" },
        label: { type: String, default: undefined },
        moreLabel: { type: String, default: undefined },
        class: { type: [String, Array, Object] as PropType<HTMLAttributes["class"]>, default: undefined },
    },
    setup (props, { slots }) {
        provide(AVATAR_GROUP_SIZE, () => props.size);
        const moreWord = useLocaleWord(() => props.moreLabel, "memento.avatarMore", "{0} more");
        return () => {
            const avatars = flatten(slots.default?.() ?? []);
            const max = props.max === undefined ? avatars.length : Math.max(0, Math.floor(props.max));
            const shown = avatars.slice(0, max);
            const rest = avatars.length - shown.length;
            const children = [...shown];
            if (rest > 0) {
                children.push(h("span", {
                    "role": props.label ? undefined : "img",
                    "aria-label": props.label ? undefined : fillWord(moreWord.value, rest),
                    "class": cn(
                        "inline-flex shrink-0 select-none items-center justify-center rounded-full bg-muted font-medium leading-none text-muted-foreground tabular-nums",
                        AVATAR_SIZES[props.size],
                    ),
                    "data-slot": "avatar-more",
                }, `+${rest}`));
            }
            return h("div", {
                "role": props.label ? "img" : undefined,
                "aria-label": props.label,
                "class": cn(
                    "flex items-center -space-x-1 *:ring-2 *:ring-background",
                    props.class,
                ),
                "data-size": props.size,
                "data-slot": "avatar-group",
            }, children);
        };
    },
});
