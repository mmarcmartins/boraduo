import type { Preview } from "@storybook/react-vite";
import { useEffect, useLayoutEffect, type ReactNode } from "react";
import "../src/styles/global.css";
import "react-toastify/dist/ReactToastify.css";
import { DEFAULT_LOCALE, parseLocale, setLocale } from "../src/i18n/store";
import type { Locale } from "../src/i18n/types";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function LocaleSync({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  useIsomorphicLayoutEffect(() => {
    setLocale(locale);
  }, [locale]);

  return <>{children}</>;
}

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    locale: {
      description: "Active application locale",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [
          { value: "pt-BR", title: "Português (BR)", right: "pt-BR" },
          { value: "en", title: "English", right: "en" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    locale: DEFAULT_LOCALE,
    backgrounds: { value: "bg" },
  },
  decorators: [
    (Story, context) => {
      const locale = parseLocale(context.globals.locale) ?? DEFAULT_LOCALE;
      return (
        <LocaleSync locale={locale}>
          <Story />
        </LocaleSync>
      );
    },
  ],
  parameters: {
    backgrounds: {
      options: {
        bg: { name: "bg (#221D1D)", value: "#221D1D" },
        surface: { name: "surface (#23262D)", value: "#23262D" },
        surfaceAlt: { name: "surfaceAlt (#282828)", value: "#282828" },
      },
    },
    viewport: {
      options: {
        mobile: {
          name: "Mobile (390px)",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
        tablet: {
          name: "Tablet (768px)",
          styles: { width: "768px", height: "1024px" },
          type: "tablet",
        },
        desktop: {
          name: "Desktop (1280px)",
          styles: { width: "1280px", height: "800px" },
          type: "desktop",
        },
        wide: {
          name: "Wide (1920px)",
          styles: { width: "1920px", height: "1080px" },
          type: "desktop",
        },
      },
    },
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "todo",
    },
    options: {
      storySort: {
        order: ["Foundations", "Atoms", "Molecules", "Organisms", "Templates"],
      },
    },
  },
};

export default preview;
