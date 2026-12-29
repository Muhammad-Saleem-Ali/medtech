export function adminSearchTerm(value: string | string[] | undefined) {
  return (typeof value === "string" ? value : "").trim().slice(0, 120);
}
