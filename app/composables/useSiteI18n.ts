import { computed, watch } from "vue";
import { messages, type Locale, type MessageKey } from "~/constants/i18n";

const STORAGE_KEY = "mystore:locale";

const interpolate = (template: string, params?: Record<string, string | number>) => {
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(params[key] ?? ""));
};

export const useSiteI18n = () => {
  const locale = useState<Locale>("site-locale", () => "en");
  const isReady = useState<boolean>("site-locale-ready", () => false);

  const isArabic = computed(() => locale.value === "ar");
  const direction = computed(() => (isArabic.value ? "rtl" : "ltr"));

  const setLocale = (next: Locale) => {
    locale.value = next;
  };

  const toggleLocale = () => {
    locale.value = locale.value === "en" ? "ar" : "en";
  };

  const t = (key: MessageKey, params?: Record<string, string | number>) => {
    const activeMessage = messages[locale.value][key] ?? messages.en[key] ?? key;
    return interpolate(activeMessage, params);
  };

  if (import.meta.client && !isReady.value) {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ar") {
      locale.value = saved;
    }
    isReady.value = true;
  }

  if (import.meta.client) {
    watch(
      locale,
      (value) => {
        localStorage.setItem(STORAGE_KEY, value);
        document.documentElement.lang = value;
        document.documentElement.dir = value === "ar" ? "rtl" : "ltr";
      },
      { immediate: true },
    );
  }

  return {
    locale,
    isArabic,
    direction,
    setLocale,
    toggleLocale,
    t,
  };
};
