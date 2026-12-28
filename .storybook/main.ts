import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";

const fromRoot = (relativePath: string) =>
  decodeURIComponent(new URL(`../${relativePath}`, import.meta.url).pathname);

const PATH_ALIASES = {
  "@components": fromRoot("src/components"),
  "@atoms": fromRoot("src/components/atoms"),
  "@molecules": fromRoot("src/components/molecules"),
  "@organisms": fromRoot("src/components/organisms"),
  "@templates": fromRoot("src/components/templates"),
  "@layouts": fromRoot("src/layouts"),
  "@utils": fromRoot("src/utils"),
  "@i18n": fromRoot("src/i18n"),
  "@hooks": fromRoot("src/hooks"),
  "@": fromRoot("src"),
};

function hasTailwindPlugin(plugins: unknown): boolean {
  if (!Array.isArray(plugins)) {
    return (
      typeof plugins === "object" &&
      plugins !== null &&
      "name" in plugins &&
      typeof (plugins as { name?: unknown }).name === "string" &&
      (plugins as { name: string }).name.startsWith("@tailwindcss/vite")
    );
  }
  return plugins.some((plugin) => hasTailwindPlugin(plugin));
}

const config: StorybookConfig = {
  stories: [
    "../src/stories/**/*.mdx",
    "../src/components/**/*.stories.@(ts|tsx)",
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  staticDirs: ["../public"],
  viteFinal: async (viteConfig) => {
    const existingPlugins = viteConfig.plugins ?? [];
    if (!hasTailwindPlugin(existingPlugins)) {
      viteConfig.plugins = [...existingPlugins, tailwindcss()];
    }
    viteConfig.resolve = {
      ...viteConfig.resolve,
      alias: {
        ...(Array.isArray(viteConfig.resolve?.alias)
          ? {}
          : viteConfig.resolve?.alias),
        ...PATH_ALIASES,
      },
    };
    return viteConfig;
  },
};

export default config;
