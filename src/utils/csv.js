export function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const cols = line.split(',').map(c => c.trim());
    const obj = {};
    headers.forEach((h,i) => obj[h] = cols[i] ?? "");
    return obj;
  });
}

export function tagStrToArray(s) {
  if (!s) return [];
  return s.split('|').map(t => t.trim()).filter(Boolean);
}
export function tagArrayToStr(arr) {
  if (!arr || arr.length === 0) return "";
  return arr.join('|');
}

export function assetsToCSV(assets) {
  const header = ['description','tag_key','category','path','asset_tags','work_tags','favorite_tags','note'];
  const rows = assets.map(a => {
    return [
      a.name,
      a.id,
      a.category,
      a.path,
      tagArrayToStr(a.assetTags),
      tagArrayToStr(a.workTags),
      tagArrayToStr(a.favoriteTags),
      (a.note || "").replace(/\n/g," ")
    ].map(v => `\"${String(v).replace(/\"/g,'\"\"')}\"`).join(',');
  });
  return [header.join(','), ...rows].join('\n');
}