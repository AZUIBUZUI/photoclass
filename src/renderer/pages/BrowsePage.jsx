import React, { useEffect, useCallback, useRef, useState } from 'react';
import useStore from '../stores';
import ImageViewer from '../components/viewer/ImageViewer';
import RatingStrip from '../components/viewer/RatingStrip';
import TagSidePanel from '../components/tagging/TagSidePanel';
import Filmstrip from '../components/grid/Filmstrip';
import FilterBar from '../components/filter/FilterBar';
import DropZone from '../components/common/DropZone';
import Icon from '../components/common/Icon';
import { useShortcuts } from '../features/shortcuts/useShortcuts';

export default function BrowsePage() {
  const open = useStore(s => s.isProjectOpen);
  const images = useStore(s => s.images);
  const setImages = useStore(s => s.setImages);
  const currentId = useStore(s => s.currentId);
  const setCurrentId = useStore(s => s.setCurrentId);
  const sortBy = useStore(s => s.sortBy);
  const sortDir = useStore(s => s.sortDir);
  const filterTagIds = useStore(s => s.filterTagIds);
  const filterRatings = useStore(s => s.filterRatings);
  const filterFavOnly = useStore(s => s.filterFavOnly);
  const filterNoTheme = useStore(s => s.filterNoTheme);
  const selectedIds = useStore(s => s.selectedIds);
  const fullscreen = useStore(s => s.fullscreen);
  const showFilterBar = useStore(s => s.showFilterBar);
  const setShowFilterBar = useStore(s => s.setShowFilterBar);
  const clearFilters = useStore(s => s.clearFilters);
  const setImporting = useStore(s => s.setImporting);
  const setImportProgress = useStore(s => s.setImportProgress);
  const addToast = useStore(s => s.addToast);
  const setAutoAdvance = useStore(s => s.setAutoAdvance);
  const setCellSize = useStore(s => s.setCellSize);

  const [copyProgress, setCopyProgress] = useState(null);

  const restoredRef = useRef(false);
  const hasFilters = filterTagIds.length > 0 || filterRatings.length > 0 || filterFavOnly || filterNoTheme;
  const copyTargetCount = selectedIds.length || images.length;

  useShortcuts();

  useEffect(() => {
    if (!open) return;
    (async () => {
      const [a, c] = await Promise.all([
        window.api.invoke('settings:get', 'autoAdvance'),
        window.api.invoke('settings:get', 'gridCellSize'),
      ]);
      if (a.data !== null) setAutoAdvance(a.data === 'true');
      if (c.data !== null) setCellSize(Number(c.data));
    })();
  }, [open]);

  const load = useCallback(async () => {
    if (!open) return;
    const r = await window.api.invoke('image:list', {
      tagIds: filterTagIds.length ? filterTagIds : undefined,
      ratings: filterRatings.length ? filterRatings : undefined,
      favoriteOnly: filterFavOnly || undefined,
      noThemeOnly: filterNoTheme || undefined,
      sortBy, sortDirection: sortDir,
    });
    if (r.data) {
      setImages(r.data);
      if (!restoredRef.current && r.data.length) {
        restoredRef.current = true;
        if (!hasFilters) {
          const saved = await window.api.invoke('settings:get', 'lastImageId');
          if (saved.data) {
            const savedId = Number(saved.data);
            if (r.data.some(img => img.id === savedId)) {
              setCurrentId(savedId);
              return;
            }
          }
        }
      }
      if (!currentId && r.data.length) setCurrentId(r.data[0].id);
    }
  }, [open, filterTagIds, filterRatings, filterFavOnly, filterNoTheme, sortBy, sortDir, hasFilters]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (images.length && !currentId) setCurrentId(images[0].id);
  }, [images]);

  useEffect(() => {
    if (!open || !currentId || !restoredRef.current) return;
    window.api.invoke('settings:set', 'lastImageId', String(currentId));
  }, [currentId, open]);

  async function doImportFiles(filePaths) {
    setImporting(true);
    setImportProgress({ current: 0, total: filePaths.length });
    const unsub = window.api.onImportProgress(p => setImportProgress(p));
    const r = await window.api.invoke('image:importFiles', filePaths);
    unsub();
    setImporting(false);
    if (r.error) { addToast('导入失败: ' + r.error, 'error'); return; }
    addToast(`导入: ${r.data.imported} 新增, ${r.data.skipped} 跳过`, 'success');
    load();
  }

  async function doImportFolder(folderPath) {
    setImporting(true);
    const unsub = window.api.onImportProgress(p => setImportProgress(p));
    const r = await window.api.invoke('image:importFolder', folderPath);
    unsub();
    setImporting(false);
    if (r.error) { addToast('导入失败: ' + r.error, 'error'); return; }
    addToast(`导入: ${r.data.imported} 新增, ${r.data.skipped} 跳过`, 'success');
    load();
  }

  useEffect(() => {
    const h = e => doImportFolder(e.detail);
    window.addEventListener('import-folder', h);
    return () => window.removeEventListener('import-folder', h);
  }, []);

  async function doCopyOriginals() {
    const ids = selectedIds.length ? selectedIds : images.map(i => i.id);
    if (!ids.length) { addToast('没有可复制的图片', 'info'); return; }
    const r = await window.api.invoke('dialog:openFolder', { title: '选择复制目标文件夹' });
    const dest = r.data?.[0];
    if (!dest) return;

    const CHUNK = 500;
    let base = 0;
    let copied = 0;
    const unsub = window.api.onExportProgress(p => setCopyProgress({ current: base + p.current, total: ids.length }));
    try {
      for (let i = 0; i < ids.length; i += CHUNK) {
        const res = await window.api.invoke('export:copyFiles', ids.slice(i, i + CHUNK), dest);
        if (res.error) { addToast('复制失败: ' + res.error, 'error'); return; }
        copied += res.data.copied;
        base += res.data.total;
      }
      addToast(`已复制 ${copied} 张原图到 ${dest}`, 'success');
    } finally {
      unsub();
      setCopyProgress(null);
    }
  }

  if (!open) return null;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {!fullscreen && (
        <div className="h-9 shrink-0 bg-white border-b border-surface-200 flex items-center justify-between px-3 gap-2">
          <div className="flex items-center gap-2">
            <button onClick={() => setShowFilterBar(!showFilterBar)}
              className={`px-2 py-1 border rounded-lg text-xs transition-all duration-200 ${showFilterBar || hasFilters ? 'bg-accent-500/10 border-accent-500/30 text-accent-500' : 'bg-surface-100 border-surface-300 text-surface-800 hover:bg-surface-200'}`}>
              <Icon name="filter" size={14} className="inline mr-1" />筛选
            </button>
            {hasFilters && (
              <button onClick={clearFilters} className="px-2 py-1 text-xs text-ios-red hover:bg-ios-red/10 rounded-lg transition-colors">清除筛选</button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {copyProgress && (
              <span className="text-2xs text-surface-800">复制中 {copyProgress.current}/{copyProgress.total}</span>
            )}
            <button onClick={doCopyOriginals} disabled={!!copyProgress || !copyTargetCount}
              title={selectedIds.length ? '复制已选图片的原图' : '复制当前列表全部图片的原图'}
              className="px-2.5 py-1 bg-surface-100 border border-surface-300 rounded-lg text-xs text-surface-900 hover:bg-surface-200 disabled:opacity-50 transition-colors">
              <Icon name="copy" size={14} className="inline mr-1" />复制原图（{selectedIds.length ? `已选 ${selectedIds.length}` : `当前 ${images.length}`}）
            </button>
          </div>
        </div>
      )}

      {showFilterBar && <FilterBar onRefresh={load} />}

      {fullscreen ? (
        /* Fullscreen: only the image viewer, no chrome */
        <div className="flex-1 overflow-hidden">
          <ImageViewer />
        </div>
      ) : (
        <>
          {/* Main area: viewer + rating strip (center) + tag panel (right) */}
          <div className="flex-1 flex overflow-hidden min-h-0">
            <div className="flex-1 flex flex-col overflow-hidden min-w-0">
              <ImageViewer />
              <RatingStrip imageId={currentId} />
            </div>
            <TagSidePanel imageId={currentId} />
          </div>

          {/* Bottom filmstrip */}
          <Filmstrip />
        </>
      )}

      <DropZone onDrop={doImportFiles} />
    </div>
  );
}
