export function getA11yProps(title?: string) {
  if (title) {
    return { role: "img" as const, "aria-label": title };
  }
  return { "aria-hidden": true as const };
}
