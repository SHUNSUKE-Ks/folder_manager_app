import React, { useState, useEffect, useCallback } from 'react';

const CATEGORIES = ['bg', 'chara', 'item', 'bgm', 'se'];

// --- Helper Functions for Filename/Extension ---
const getFilenameWithoutExtension = (filename) => {
  const lastDotIndex = filename.lastIndexOf('.');
  if (lastDotIndex === -1) return filename;
  return filename.substring(0, lastDotIndex);
};

const getExtension = (filename) => {
  const lastDotIndex = filename.lastIndexOf('.');
  if (lastDotIndex === -1) return '';
  return filename.substring(lastDotIndex);
};
// --- End Helper Functions ---

const ImageModal = ({ imageUrl, onClose, onPrev, onNext }) => {
  if (!imageUrl) return null;

  const handleModalContentClick = (e) => { e.stopPropagation(); };
  const handlePrevClick = (e) => { e.stopPropagation(); onPrev(); };
  const handleNextClick = (e) => { e.stopPropagation(); onNext(); };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.8)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', zIndex: 1000,
      }}
    >
      <button onClick={handlePrevClick} style={{...navButtonStyle, left: '10px'}}>&#10094;</button>
      <div onClick={handleModalContentClick} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', maxHeight: '100%', maxWidth: '100%' }}>
        <img src={imageUrl} alt="Enlarged asset" style={{ maxHeight: '90vh', maxWidth: '90vw', objectFit: 'contain' }} />
      </div>
      <button onClick={handleNextClick} style={{...navButtonStyle, right: '10px'}}>&#10095;</button>
    </div>
  );
};

const navButtonStyle = {
  position: 'absolute', top: '50%', transform: 'translateY(-50%)',
  background: 'rgba(0,0,0,0.3)', color: 'white', border: 'none',
  fontSize: '2rem', cursor: 'pointer', padding: '10px 20px',
  userSelect: 'none', borderRadius: '8px'
};

export default function FolderManagementScreen1() {
  // --- States ---
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [assets, setAssets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [renamingName, setRenamingName] = useState(null);
  const [draftName, setDraftName] = useState('');
  const [modalImageIndex, setModalImageIndex] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // --- Derived States / Memoized Values ---
  const filteredAssets = (assets || []).filter(asset =>
    asset.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const isSoundCategory = activeCategory === 'bgm' || activeCategory === 'se';
  const imageAssets = isSoundCategory ? [] : filteredAssets;
  const modalImageUrl = modalImageIndex !== null && imageAssets.length > 0 ? imageAssets[modalImageIndex]?.path : null;


  // --- Callbacks ---
  const fetchAssets = useCallback(async () => {
    const fetchedAssets = await window.electronAPI.getAssetList(activeCategory);
    setAssets(fetchedAssets);
  }, [activeCategory]);

  const showNextImage = useCallback(() => {
    if (modalImageIndex === null || imageAssets.length === 0) return;
    const nextIndex = (modalImageIndex + 1) % imageAssets.length;
    setModalImageIndex(nextIndex);
  }, [modalImageIndex, imageAssets.length]);

  const showPrevImage = useCallback(() => {
    if (modalImageIndex === null || imageAssets.length === 0) return;
    const prevIndex = (modalImageIndex - 1 + imageAssets.length) % imageAssets.length;
    setModalImageIndex(prevIndex);
  }, [modalImageIndex, imageAssets.length]);

  const handleCancelRename = useCallback(() => {
    setRenamingName(null);
    setDraftName('');
  }, []);

  const handleStartRename = useCallback((asset) => {
    setRenamingName(asset.name);
    setDraftName(getFilenameWithoutExtension(asset.name)); // Use helper
  }, []);

  const handleSaveRename = useCallback(async (oldName) => {
    const originalExtension = getExtension(oldName);
    const newNameWithExtension = draftName + originalExtension;

    if (newNameWithExtension === oldName || renamingName === null) {
      handleCancelRename();
      return;
    }
    const result = await window.electronAPI.renameAsset({
      category: activeCategory,
      oldName,
      newName: newNameWithExtension,
    });

    if (result.success) {
      await fetchAssets();
      handleCancelRename();
    } else {
      alert(`Error renaming file: ${result.error}`);
      setRenamingName(null);
    }
  }, [activeCategory, draftName, renamingName, fetchAssets, handleCancelRename]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      if (renamingName) {
        handleCancelRename();
      } else if (modalImageIndex !== null) {
        setModalImageIndex(null);
      }
      return;
    }

    if (modalImageIndex !== null) {
      if (e.key === 'ArrowRight') showNextImage();
      if (e.key === 'ArrowLeft') showPrevImage();
      return;
    }

    if (document.activeElement.tagName === 'INPUT') {
      return;
    }

    if (e.key === '/') {
      e.preventDefault();
      document.getElementById('search-input')?.focus();
    }
    if (e.key === '¥' || e.key === '\\') {
      window.electronAPI.openFolder(activeCategory);
    }
    const keyAsNumber = parseInt(e.key, 10);
    if (!isNaN(keyAsNumber) && keyAsNumber >= 1 && keyAsNumber <= CATEGORIES.length) {
      const categoryIndex = keyAsNumber - 1;
      setActiveCategory(CATEGORIES[categoryIndex]);
    }
  }, [activeCategory, renamingName, modalImageIndex, showNextImage, showPrevImage, handleCancelRename]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length === 0) return;

    const copyPromises = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.path) {
        copyPromises.push(
          window.electronAPI.copyAssetFile({ sourcePath: file.path, category: activeCategory })
        );
      }
    }

    try {
      const results = await Promise.all(copyPromises);
      const failedCopies = results.filter(r => !r.success);
      if (failedCopies.length > 0) {
        alert(`Failed to copy ${failedCopies.length} files:\n${failedCopies.map(f => f.error).join('\n')}`);
      } else {
        await fetchAssets();
      }
    } catch (error) {
      alert(`An unexpected error occurred during file copy: ${error.message}`);
    }
  }, [activeCategory, fetchAssets]);


  // --- Effects ---
  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);


  // --- Render Helpers ---
  const renderRenameUI = (asset) => {
    if (renamingName === asset.name) {
      return (
        <div style={{ marginTop: '5px' }}>
          <input
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveRename(asset.name);
              if (e.key === 'Escape') handleCancelRename();
            }}
            onBlur={() => handleSaveRename(asset.name)}
            style={{ width: '90%', margin: 'auto' }}
            autoFocus
          />
        </div>
      );
    } else {
      return (
        <div style={{ marginTop: '5px' }} onClick={() => handleStartRename(asset)}>
          <p style={{ margin: '0', fontSize: '12px', wordBreak: 'break-all', cursor: 'pointer' }}>{asset.name}</p>
        </div>
      );
    }
  };


  // --- Main Render ---
  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        border: isDragging ? '2px dashed #007bff' : '2px dashed transparent',
        transition: 'border-color 0.2s ease-in-out',
      }}
    >
      <div style={{ padding: '10px' }}>
        <input
          id="search-input"
          type="text"
          placeholder="Search... (Press '/' to focus)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '100%', padding: '8px' }}
        />
      </div>

      <div style={{ padding: '10px', borderBottom: '1px solid #ccc' }}>
        {CATEGORIES.map((category, index) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            style={{
              padding: '10px',
              fontWeight: activeCategory === category ? 'bold' : 'normal',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer'
            }}
          >
            {`${index + 1}: ${category.toUpperCase()}`}
          </button>
        ))}
      </div>

      <div style={{ padding: '10px', flexGrow: 1, overflowY: 'auto' }}>
        <h3>{activeCategory.toUpperCase()}</h3>
        {isSoundCategory ? (
          <ul>
            {filteredAssets.map(asset => (
              <li key={asset.name} style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                {renderRenameUI(asset)}
              </li>
            ))}
          </ul>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
            {imageAssets.map((asset, index) => (
              <div key={asset.name} style={{ border: '1px solid #eee', padding: '5px', textAlign: 'center' }}>
                <img 
                  src={asset.path} 
                  alt={asset.name} 
                  style={{ width: '100%', height: '100px', objectFit: 'cover', cursor: 'pointer' }}
                  onClick={() => setModalImageIndex(index)}
                />
                {renderRenameUI(asset)}
              </div>
            ))}
          </div>
        )}
      </div>

      <ImageModal
        imageUrl={modalImageUrl}
        onClose={() => setModalImageIndex(null)}
        onNext={showNextImage}
        onPrev={showPrevImage}
      />
    </div>
  );
}