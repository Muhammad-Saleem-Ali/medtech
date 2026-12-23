export function parseSeoKeywords(value: string) {
  const keywords = [...new Set(value.split(/[,\r\n]+/).map((item) => item.trim()).filter(Boolean))];
  if (keywords.length > 20 || keywords.some((item) => item.length > 60)) return undefined;
  return keywords;
}
