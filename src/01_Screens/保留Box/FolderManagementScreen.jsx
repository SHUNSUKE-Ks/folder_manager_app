//保留20251018_初期実装
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { sampleAssets } from "../../data/sampleAssets";
import { assetsToCSV } from "../../utils/csv";
import Header from "../../components/Header";
import CategoryTab from "../../components/CategoryTab";
import TagPanel from "../../components/TagPanel";
import TagEditor from "../../components/TagEditor";
import ShortcutHint from "../../components/ShortcutHint";

const CATEGORY_ORDER = ["bg", "chara", "item", "bgm", "se", "other1", "other2", "other3", "other4"];

export default function FolderManagementScreen() {
  const [assets, setAssets] = useState(sampleAssets);
  const [activeCategory, setActiveCategory] = useState("bg");
  const [isTagPanelOpen, setIsTagPanelOpen] = useState(true);
  const [filter, setFilter] = useState({
    assetTags: [],
    workTags: [],
    favoriteOnly: false,
    search: "",
    tagLogic: "AND"
  });
  const [editingAsset, setEditingAsset] = useState(null);

  const handleKeyDown = useCallback((e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) return;

    if (e.key >= "1" && e.key <= "9") {
      const idx = Number(e.key) - 1;
      const cat = CATEGORY_ORDER[idx];
      if (cat) setActiveCategory(cat);
    } else if (e.key === "0") {
      setIsTagPanelOpen((prev) => !prev);
    } else if (e.key === "f") {
      setFilter((prev) => ({ ...prev, favoriteOnly: !prev.favoriteOnly }));
    } else if (e.key === "/") {
      e.preventDefault();
      document.getElementById("asset-search")?.focus();
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      if (a.category !== activeCategory) return false;
      if (filter.favoriteOnly && (!a.favoriteTags || a.favoriteTags.length === 0)) return false;
      if (filter.search) {
        const s = filter.search.toLowerCase();
        if (!a.name.toLowerCase().includes(s) && !(a.note || "").toLowerCase().includes(s)) return false;
      }
      const checkTags = (selected, targetArr) => {
        if (!selected || selected.length === 0) return true;
        if (!targetArr) return false;
        if (filter.tagLogic === "AND") {
          return selected.every((t) => targetArr.includes(t));
        } else {
          return selected.some((t) => targetArr.includes(t));
        }
      };
      if (!checkTags(filter.assetTags, a.assetTags)) return false;
      if (!checkTags(filter.workTags, a.workTags)) return false;
      return true;
    });
  }, [assets, activeCategory, filter]);

  const handleSaveAsset = (updated) => {
    setAssets((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    setEditingAsset(null);
  };

  const handleExportCSV = () => {
    const csv = assetsToCSV(assets);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tags_for_notion.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="screen-root">
      <Header title="Harm - Asset Picker" onSettings={() => alert("設定")} />
      <div className="controls">
        <input
          id="asset-search"
          placeholder="検索 (ファイル名 / メモ)"
          value={filter.search}
          onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
        />
        <label>
          <input
            type="checkbox"
            checked={filter.favoriteOnly}
            onChange={(e) => setFilter((f) => ({ ...f, favoriteOnly: e.target.checked }))}
          />{" "}
          お気に入りのみ
        </label>
        <select value={filter.tagLogic} onChange={(e) => setFilter((f) => ({ ...f, tagLogic: e.target.value }))}>
          <option value="AND">AND</option>
          <option value="OR">OR</option>
        </select>

        <button onClick={handleExportCSV}>CSVエクスポート</button>
      </div>

      <div className="content-area">
        <div className="left-area">
          <CategoryTab categories={CATEGORY_ORDER} active={activeCategory} onChange={setActiveCategory} />
          <div className="folder-view">
            <h3>
              Category: {activeCategory} — {filteredAssets.length} 件
            </h3>
            <div className="asset-grid">
              {filteredAssets.map((a) => (
                <div key={a.id} className="asset-card">
                  <div className="asset-thumb">{/* optional: show image */}</div>
                  <div className="asset-body">
                    <div className="asset-name">{a.name}</div>
                    <div className="asset-tags">
                      <div className="asset-tags-type">
                        <small>Asset:</small>
                        {a.assetTags.map((t) => (
                          <span key={t} className="tag small">
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="asset-tags-type">
                        <small>Work:</small>
                        {a.workTags.map((t) => (
                          <span key={t} className="tag small work">
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="asset-tags-type">
                        <small>Fav:</small>
                        {a.favoriteTags.map((t) => (
                          <span key={t} className="tag small fav">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="asset-actions">
                      <button onClick={() => setEditingAsset(a)}>Edit Tags</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {isTagPanelOpen && (
          <div className="right-panel">
            <TagPanel assets={assets} onApplyFilter={(newFilter) => setFilter((f) => ({ ...f, ...newFilter }))} />
          </div>
        )}
      </div>

      {editingAsset && (
        <TagEditor asset={editingAsset} onClose={() => setEditingAsset(null)} onSave={handleSaveAsset} />
      )}

      <ShortcutHint
        mapping={{
          1: "bg",
          2: "chara",
          3: "item",
          0: "toggle tag panel",
          f: "お気に入り切替",
          "/": "検索フォーカス"
        }}
      />
    </div>
  );
}
