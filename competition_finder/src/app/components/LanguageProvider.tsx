"use client";
import { useState, useEffect } from "react";

type Lang = "en" | "th";

const STORAGE_KEY = "cf_lang";

const translations: Record<Lang, Record<string, string>> = {
  en: {
    feed: "Feed",
    create: "Create",
    profile: "Profile",
    interested: "I'm interested",
    looking_for_teammates: "Looking for teammates",
    deadline_soon: "Deadline soon",
    add_post: "Add post",
  },
  th: {
    feed: "ฟีด",
    create: "สร้างโพสต์",
    profile: "โปรไฟล์",
    interested: "ฉันสนใจ",
    looking_for_teammates: "กำลังหาทีม",
    deadline_soon: "กำหนดส่งใกล้หมด",
    add_post: "เพิ่มโพสต์",
  },
};

export function useLang() {
  const [lang, setLang] = useState<Lang>((typeof window !== "undefined" && (localStorage.getItem(STORAGE_KEY) as Lang)) || "en");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // ignore
    }
  }, [lang]);

  function toggle() {
    setLang((l) => (l === "en" ? "th" : "en"));
  }

  function t(key: string) {
    return translations[lang]?.[key] ?? translations.en[key] ?? key;
  }

  return { lang, toggle, t } as const;
}

export default useLang;
