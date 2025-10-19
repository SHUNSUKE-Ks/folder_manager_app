import React, { useMemo } from 'react';

export default function TagPanel({ assets = [], onApplyFilter = () => {} }) {
  const summary = useMemo(() => {
    const s = { assetTags: {}, workTags: {}, favoriteTags: {} };
    assets.forEach(a => {
      (a.assetTags || []).forEach(t => s.assetTags[t] = (s.assetTags[t] || 0) + 1);
      (a.workTags || []).forEach(t => s.workTags[t] = (s.workTags[t] || 0) + 1);
      (a.favoriteTags || []).forEach(t => s.favoriteTags[t] = (s.favoriteTags[t] || 0) + 1);
    });
    return s;
  }, [assets]);

  return (
    <aside className="tag-panel">
      <h4>Tag一覧</h4>

      <div className="tag-block">
        <h5>Assetタグ</h5>
        <div className="tag-cloud">
          {Object.entries(summary.assetTags).sort().map(([t,c]) => (
            <button key={t} className="tag-btn" onClick={() => onApplyFilter({ assetTags: [t] })}>
              {t} ({c})
            </button>
          ))}
        </div>
      </div>

      <div className="tag-block">
        <h5>作品タグ</h5>
        <div className="tag-cloud">
          {Object.entries(summary.workTags).sort().map(([t,c]) => (
            <button key={t} className="tag-btn" onClick={() => onApplyFilter({ workTags: [t] })}>
              {t} ({c})
            </button>
          ))}
        </div>
      </div>

      <div className="tag-block">
        <h5>お気に入りタグ</h5>
        <div className="tag-cloud">
          {Object.entries(summary.favoriteTags).sort().map(([t,c]) => (
            <button key={t} className="tag-btn" onClick={() => onApplyFilter({ favoriteOnly: true })}>
              {t} ({c})
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}