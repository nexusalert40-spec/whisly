import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { hairline, space, useThemeColors } from "@/lib/theme";

export type SheetAction = { label: string; destructive?: boolean; onPress: () => void };

/** A short list of choices that rises from the bottom edge; tapping outside closes it. */
export function Sheet({ title, actions, open, onClose }: { title?: string; actions: SheetAction[]; open: boolean; onClose: () => void }) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" onPress={onClose} style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(20,16,23,0.4)" }}>
        <View accessibilityViewIsModal className="rounded-t-hero bg-card" style={{ paddingBottom: insets.bottom + space.stack, paddingTop: space.stack }}>
          {title ? (
            <Text className="px-margin py-item text-[13px] text-muted-foreground" numberOfLines={1}>
              {title}
            </Text>
          ) : null}
          {actions.map((action, i) => (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              onPress={() => {
                onClose();
                action.onPress();
              }}
              className="min-h-[52px] justify-center px-margin active:bg-secondary"
              style={i === actions.length - 1 ? undefined : { borderBottomWidth: hairline, borderBottomColor: colors.border }}
            >
              <Text className={action.destructive ? "text-[17px] text-destructive" : "text-[17px]"}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}
