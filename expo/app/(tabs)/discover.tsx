import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { Empty, ListSkeleton, LoadFailed, SectionTitle } from "@/components/whisly/parts";
import { Chip, CreatorCard, MemberRow } from "@/components/whisly/people";
import { StoryCard } from "@/components/whisly/StoryCard";
import { TabTitle, useTabPadding } from "@/components/whisly/TabScreen";
import { discoverMembers, getMyProfile } from "@/lib/api.gen";
import { CATEGORIES, type CategoryId, LANGUAGES, type LanguageId } from "@/lib/catalog";
import { useMember } from "@/lib/gate";
import { useLoad } from "@/lib/load";
import { useStoryList } from "@/lib/story-list";
import { space, useThemeColors } from "@/lib/theme";

type Sort = "trending" | "new";

export default function DiscoverScreen() {
  const colors = useThemeColors();
  const padding = useTabPadding();
  const { ready } = useMember();
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [language, setLanguage] = useState<LanguageId | null>(null);
  const [sort, setSort] = useState<Sort>("new");

  useEffect(() => {
    // Ask once typing rests, not on every letter.
    const timer = setTimeout(() => setSearch(typed.trim()), 350);
    return () => clearTimeout(timer);
  }, [typed]);

  const searching = search.length >= 2;
  const stories = useStoryList(
    { sort, limit: 20, ...(category ? { category } : {}), ...(language ? { language } : {}), ...(searching ? { search } : {}) },
    ready,
  );
  const profile = useLoad(getMyProfile, ready);
  const people = useLoad(() => discoverMembers(searching ? { search } : {}), ready);
  const { reload: reloadPeople } = people;
  useEffect(() => {
    if (ready) void reloadPeople();
  }, [search, ready, reloadPeople]);
  const members = people.data?.members ?? [];

  const header = (
    <View>
      <TabTitle title="Discover" />
      <View className="px-margin">
        <Input
          value={typed}
          onChangeText={setTyped}
          placeholder="Search people and stories"
          accessibilityLabel="Search people and stories"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        {profile.data?.countryName ? (
          <Text className="mt-stack text-[13px] text-muted-foreground">
            Showing people and stories from {profile.data.countryName}.{" "}
            <Text className="text-[13px] text-primary" onPress={() => router.push("/country")}>
              Change country
            </Text>
          </Text>
        ) : null}
      </View>

      {searching ? (
        <View>
          <SectionTitle>People</SectionTitle>
          {members.length ? (
            members.map((m) => <MemberRow key={m.id} id={m.id} name={m.name} detail={m.username ? `@${m.username}` : null} />)
          ) : (
            <Text className="px-margin text-[15px] text-muted-foreground">{people.loading ? "Searching…" : `No one found for "${search}".`}</Text>
          )}
        </View>
      ) : members.length ? (
        <View>
          <SectionTitle>Creators to follow</SectionTitle>
          <FlatList
            horizontal
            data={members}
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => (
              <CreatorCard member={item} onChange={(following) => people.setData((d) => ({ members: d.members.map((m) => (m.id === item.id ? { ...m, following } : m)) }))} />
            )}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.item }}
          />
        </View>
      ) : null}

      <SectionTitle>Categories</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
        <Chip label="All" selected={!category} onPress={() => setCategory(null)} />
        {CATEGORIES.map((c) => (
          <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} />
        ))}
      </ScrollView>

      <SectionTitle>Language</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
        <Chip label="Any" selected={!language} onPress={() => setLanguage(null)} />
        {LANGUAGES.map((l) => (
          <Chip key={l.id} label={l.label} selected={language === l.id} onPress={() => setLanguage(l.id)} />
        ))}
      </ScrollView>

      <View className="px-margin pb-item pt-group">
        <SegmentedControl<Sort>
          options={[
            { label: "Recently published", value: "new" },
            { label: "Trending", value: "trending" },
          ]}
          value={sort}
          onChange={setSort}
        />
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        data={stories.stories ?? []}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => <StoryCard story={item} onChange={stories.change} onRemove={stories.remove} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          stories.failed ? (
            <LoadFailed what="Stories" onRetry={() => void stories.reload()} />
          ) : stories.stories ? (
            <Empty
              line={searching ? `No stories titled "${search}" here.` : sort === "trending" ? "Nothing is trending here yet. Stories appear once people listen and like." : "No stories match these filters yet."}
              action={{ label: "Record a story", onPress: () => router.navigate("/create") }}
            />
          ) : (
            <ListSkeleton />
          )
        }
        ListFooterComponent={stories.loadingMore ? <ActivityIndicator color={colors.mutedForeground} /> : undefined}
        onEndReached={() => void stories.loadMore()}
        onEndReachedThreshold={0.4}
        ItemSeparatorComponent={() => <View style={{ height: space.item }} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={padding}
      />
    </KeyboardAvoidingView>
  );
}
