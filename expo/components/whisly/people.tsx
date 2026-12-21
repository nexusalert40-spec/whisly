import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { followMember, unfollowMember } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

import { Initials } from "./parts";

/** Follow or unfollow one member; the label answers at once and goes back if the request fails. */
export function FollowButton({ memberId, following, onChange }: { memberId: string; following: boolean; onChange: (following: boolean) => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const press = async () => {
    if (busy) return;
    const next = !following;
    tick();
    setBusy(true);
    onChange(next);
    try {
      await (next ? followMember({ memberId }) : unfollowMember({ memberId }));
    } catch {
      onChange(!next);
      toast.show({ message: next ? "This member can't be followed" : "Couldn't unfollow. Try again." });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: following }}
      onPress={press}
      className={cn("min-h-[44px] min-w-[96px] items-center justify-center rounded-full px-inset active:opacity-70", following ? "bg-secondary" : "bg-primary")}
    >
      <Text className={cn("font-outfit-medium text-[15px]", following ? "text-foreground" : "text-primary-foreground")}>{following ? "Following" : "Follow"}</Text>
    </Pressable>
  );
}

type Member = { id: string; name: string; username: string | null; storyTitle: string | null; following: boolean };

/** A creator in a sideways strip: who they are, their best-known story, and Follow. */
export function CreatorCard({ member, onChange }: { member: Member; onChange: (following: boolean) => void }) {
  return (
    <View className="w-[156px] items-center gap-stack rounded-card bg-card p-inset">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${member.name}, open profile`}
        onPress={() => router.push({ pathname: "/member/[id]", params: { id: member.id } })}
        className="items-center gap-stack active:opacity-70"
      >
        <Initials name={member.name} size={56} />
        <Text className="text-center font-outfit-medium text-[15px]" numberOfLines={1}>
          {member.name}
        </Text>
        <Text className="text-center text-[13px] text-muted-foreground" numberOfLines={1}>
          {member.storyTitle ?? (member.username ? `@${member.username}` : "Whisly member")}
        </Text>
      </Pressable>
      <FollowButton memberId={member.id} following={member.following} onChange={onChange} />
    </View>
  );
}

/** A member as one line of a list. */
export function MemberRow({ id, name, detail }: { id: string; name: string; detail?: string | null }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={() => router.push({ pathname: "/member/[id]", params: { id } })}
      className="min-h-[64px] flex-row items-center gap-item px-margin active:bg-secondary"
    >
      <Initials name={name} />
      <View className="flex-1">
        <Text className="font-outfit-medium text-[17px]" numberOfLines={1}>
          {name}
        </Text>
        {detail ? (
          <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

/** One choice in a sideways row of filters. */
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn("min-h-[44px] items-center justify-center rounded-full px-inset active:opacity-70", selected ? "bg-primary" : "bg-secondary")}
    >
      <Text className={cn("text-[15px]", selected ? "font-outfit-medium text-primary-foreground" : "text-foreground")}>{label}</Text>
    </Pressable>
  );
}
