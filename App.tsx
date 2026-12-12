import React, { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, BackHandler, ActivityIndicator, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { StoreProvider, useStore, Article } from "./src/store";
import { C } from "./src/ui";
import { courses } from "./src/content";
import { NewsScreen, ArticleView } from "./src/screens/News";
import { AcademyScreen, CourseView, LessonView, QuizScreen, FlashcardsScreen, allQuestions, dailyQuestions } from "./src/screens/Academy";
import { LibraryScreen } from "./src/screens/Library";
import { HomeScreen, ProfileScreen, CountryView } from "./src/screens/HomeProfile";

type Tab = "Home" | "News" | "Academy" | "Library" | "Profile";
type Route =
  | { n: "article"; a: Article }
  | { n: "course"; id: string }
  | { n: "lesson"; cid: string; lid: string }
  | { n: "quiz"; title: string; key: string; qs: ReturnType<typeof dailyQuestions> }
  | { n: "cards" }
  | { n: "country"; name: string };

const TABS: { t: Tab; icon: string }[] = [
  { t: "Home", icon: "⌂" }, { t: "News", icon: "◉" }, { t: "Academy", icon: "▤" }, { t: "Library", icon: "§" }, { t: "Profile", icon: "○" }
];

function Shell() {
  const insets = useSafeAreaInsets();
  const { ready } = useStore();
  const [tab, setTab] = useState<Tab>("Home");
  const [stack, setStack] = useState<Route[]>([]);
  const [newsSeed, setNewsSeed] = useState<{ q: string; n: number } | null>(null);
  const [noteDraft, setNoteDraft] = useState<{ title: string; body: string; n: number } | null>(null);

  const push = useCallback((r: Route) => setStack(s => [...s, r]), []);
  const pop = useCallback(() => setStack(s => s.slice(0, -1)), []);
  const replace = useCallback((r: Route) => setStack(s => [...s.slice(0, -1), r]), []);
  const toTab = useCallback((t: Tab) => { setStack([]); setTab(t); }, []);
  const userTab = useCallback((t: Tab) => { setNoteDraft(null); setNewsSeed(null); toTab(t); }, [toTab]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (stack.length) { pop(); return true; }
      if (tab !== "Home") { setTab("Home"); return true; }
      return false;
    });
    return () => sub.remove();
  }, [stack.length, tab, pop]);

  const open = (a: Article) => push({ n: "article", a });
  const route = stack[stack.length - 1];

  let body: React.ReactNode;
  if (!ready) body = <View style={{ flex: 1, justifyContent: "center" }}><ActivityIndicator color={C.gold} size="large" /></View>;
  else if (route) {
    switch (route.n) {
      case "article":
        body = <ArticleView a={route.a} onBack={pop} onNote={a => {
          setNoteDraft({ title: a.title, body: `${a.source}\n${a.url ?? ""}\n\n`, n: Date.now() });
          toTab("Library");
        }} />; break;
      case "course":
        body = <CourseView id={route.id} onBack={pop} onLesson={lid => push({ n: "lesson", cid: route.id, lid })}
          onExam={() => { const c = courses.find(x => x.id === route.id)!; push({ n: "quiz", title: `${c.title} exam`, key: `exam-${c.id}`, qs: c.lessons.flatMap(l => l.quiz) }); }} />; break;
      case "lesson":
        body = <LessonView cid={route.cid} lid={route.lid} onBack={pop} onNext={lid => (lid ? replace({ n: "lesson", cid: route.cid, lid }) : pop())} />; break;
      case "quiz":
        body = <QuizScreen title={route.title} questions={route.qs} resultKey={route.key} onBack={pop} />; break;
      case "cards":
        body = <FlashcardsScreen onBack={pop} />; break;
      case "country":
        body = <CountryView name={route.name} onBack={pop} onNews={q => { setNewsSeed({ q, n: Date.now() }); toTab("News"); }} />; break;
    }
  } else {
    switch (tab) {
      case "Home": body = <HomeScreen go={userTab} onOpen={open} onLesson={(cid, lid) => { setTab("Academy"); setStack([{ n: "course", id: cid }, { n: "lesson", cid, lid }]); }} />; break;
      case "News": body = <NewsScreen key={newsSeed?.n ?? 0} seed={newsSeed?.q} onOpen={open} />; break;
      case "Academy": body = <AcademyScreen onCourse={id => push({ n: "course", id })} onCards={() => push({ n: "cards" })}
        onQuiz={() => push({ n: "quiz", title: "Daily challenge", key: "daily", qs: dailyQuestions() })} />; break;
      case "Library": body = <LibraryScreen key={noteDraft?.n ?? 0} initialSeg={noteDraft ? "Notes" : undefined} draft={noteDraft ?? undefined} onCountry={name => push({ n: "country", name })} />; break;
      case "Profile": body = <ProfileScreen onOpen={open} />; break;
    }
  }

  return (
    <View style={[st.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}>{body}</View>
      <View style={[st.nav, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {TABS.map(({ t, icon }) => (
          <TouchableOpacity key={t} onPress={() => userTab(t)} style={st.navItem} hitSlop={{ top: 6, bottom: 6 }}>
            <Text style={[st.navIcon, tab === t && { color: C.gold }]}>{icon}</Text>
            <Text style={[st.navText, tab === t && { color: C.gold }]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  nav: { flexDirection: "row", backgroundColor: "#0C1A29", borderTopWidth: 1, borderTopColor: C.line, paddingTop: 9 },
  navItem: { flex: 1, alignItems: "center", gap: 3 },
  navIcon: { fontSize: 19, color: C.muted },
  navText: { fontSize: 10, color: C.muted, fontWeight: "600" }
});
