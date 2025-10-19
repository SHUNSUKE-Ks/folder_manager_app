import React, { useState } from 'react';

export default function TagEditor({ asset, onSave, onClose }) {
  const [assetTags, setAssetTags] = useState([...asset.assetTags || []]);
  const [workTags, setWorkTags] = useState([...asset.workTags || []]);
  const [favoriteTags, setFavoriteTags] = useState([...asset.favoriteTags || []]);

  const addTag = (arrSetter, arr, value) => {
    const v = value.trim();
    if (!v) return;
    if (arr.includes(v)) return;
    arrSetter([...arr, v]);
  };
  const removeTag = (arrSetter, arr, v) => arrSetter(arr.filter(x => x !== v));

  return (
    <div className="modal">
      <div className="modal-content">
        <h3>タグ編集: {asset.name}</h3>

        <div>
          <label>Assetタグ</label>
          <div>
            {assetTags.map(t => <span key={t} className="tag"><button onClick={() => removeTag(setAssetTags, assetTags, t)}>×</button>{t}</span>)}
            <input placeholder="追加 (enter)" onKeyDown={(e) => { if (e.key==='Enter') { addTag(setAssetTags, assetTags, e.target.value); e.target.value=''; }}} />
          </div>
        </div>

        <div>
          <label>作品タグ</label>
          <div>
            {workTags.map(t => <span key={t} className="tag"><button onClick={() => removeTag(setWorkTags, workTags, t)}>×</button>{t}</span>)}
            <input placeholder="追加 (enter)" onKeyDown={(e) => { if (e.key==='Enter') { addTag(setWorkTags, workTags, e.target.value); e.target.value=''; }}} />
          </div>
        </div>

        <div>
          <label>お気に入りタグ</label>
          <div>
            {favoriteTags.map(t => <span key={t} className="tag"><button onClick={() => removeTag(setFavoriteTags, favoriteTags, t)}>×</button>{t}</span>)}
            <input placeholder="追加 (enter)" onKeyDown={(e) => { if (e.key==='Enter') { addTag(setFavoriteTags, favoriteTags, e.target.value); e.target.value=''; }}} />
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={() => onSave({...asset, assetTags, workTags, favoriteTags})}>保存</button>
          <button onClick={onClose}>閉じる</button>
        </div>
      </div>
    </div>
  );
}