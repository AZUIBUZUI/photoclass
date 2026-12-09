import React from 'react';
import useStore from '../stores';
import Icon from '../components/common/Icon';

const KEYS = [
  ['1 ~ 5', '评分 1★ ~ 5★'], ['0', '清除评分'], ['`', '收藏'],
  ['← →', '切换图片'], ['F', '全屏'], ['Ctrl+=/-', '缩放'],
  ['Delete', '移除图片'], ['Ctrl+I', '导入'],
];

export default function SettingsPage() {
  const autoAdvance = useStore(s => s.autoAdvance);
  const setAutoAdvance = useStore(s => s.setAutoAdvance);
  const cellSize = useStore(s => s.cellSize);
  const setCellSize = useStore(s => s.setCellSize);
  const addToast = useStore(s => s.addToast);

  return (
    <div className="h-full overflow-y-auto p-6 bg-surface-100">
      <h2 className="text-xl font-bold text-surface-900 mb-6 flex items-center gap-2">
        <Icon name="settings" size={22} /> 设置
      </h2>

      {/* Toggles */}
      <section className="mb-8">
        <h3 className="text-sm font-semibold text-surface-800 mb-3 pb-2 border-b border-surface-200">偏好</h3>
        <div className="flex items-center justify-between py-2.5">
          <div><div className="text-sm text-surface-900">打标签后自动跳下一张</div></div>
          <button onClick={async () => {
            const v = !autoAdvance; setAutoAdvance(v);
            await window.api.invoke('settings:set', 'autoAdvance', String(v));
          }}
            className={`w-11 h-6 rounded-full transition-colors relative ${autoAdvance ? 'bg-accent-500' : 'bg-surface-300'}`}>
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-all ${autoAdvance ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
        <div className="py-2.5">
          <div className="text-sm text-surface-900 mb-2">缩略图大小: {cellSize}px</div>
          <input type="range" min="100" max="400" step="20" value={cellSize}
            onChange={e => setCellSize(Number(e.target.value))}
            onMouseUp={async () => { await window.api.invoke('settings:set', 'gridCellSize', String(cellSize)); addToast('已保存', 'success'); }}
            className="w-full max-w-xs accent-accent-500" />
        </div>
      </section>

      {/* Theme tags */}
      <section className="mb-8">
        <h3 className="text-sm font-semibold text-surface-800 mb-3 pb-2 border-b border-surface-200">主题标签</h3>
        <p className="text-2xs text-surface-700">
          在浏览页右侧标签面板管理主题标签：点「+」添加，悬停标签可改名、删除或设置快捷键；点击标签即可给当前图片打上。
        </p>
      </section>

      {/* Shortcut reference */}
      <section className="mb-8">
        <h3 className="text-sm font-semibold text-surface-800 mb-3 pb-2 border-b border-surface-200">快捷键速查</h3>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1">
          {KEYS.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-1.5">
              <span className="text-sm text-surface-800">{v}</span>
              <kbd className="px-1.5 py-0.5 bg-surface-200 text-xs text-surface-900 rounded-md border border-surface-300 font-mono">{k}</kbd>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
