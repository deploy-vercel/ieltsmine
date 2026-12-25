export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const PRACTICE_HREF = "/practice";

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "learn",
    label: "Learn",
    items: [
      { href: "/vocabulary", label: "Vocabulary", description: "Words with Bengali meanings", icon: "📚" },
      { href: "/word-lab", label: "Word Lab", description: "Any word, 3 IELTS sentences", icon: "🧪" },
      { href: "/expressions", label: "Expressions & Idioms", description: "Band 7+ phrases", icon: "💬" },
      { href: "/connectors", label: "Connectors", description: "200 cohesive devices", icon: "🔗" },
    ],
  },
  {
    id: "coach",
    label: "AI Coach",
    items: [
      { href: "/translation", label: "Translation Studio", description: "Bangla to 3 English levels", icon: "🌐" },
      { href: "/writing", label: "Writing Coach", description: "Fix and upgrade your writing", icon: "✍️" },
      { href: "/speaking", label: "Speaking Buddy", description: "Chat and get corrected", icon: "🎤" },
    ],
  },
];

export const isRouteActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
