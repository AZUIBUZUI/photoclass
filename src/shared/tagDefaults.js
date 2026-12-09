// ============================================================
// PhotoClass 默认分类体系 & 快捷键
// 新建项目时自动写入数据库
// ============================================================

// 分类维度 + 标签（快捷键存入 tag 表）
// 主题维度默认不带任何标签，由用户自行添加、改名、删除
export const DEFAULT_DIMENSIONS = [
  {
    name: '主题', color: '#007AFF', sort_order: 0, is_multiselect: 1, is_rating: 0,
    tags: [],
    keys: [],
  },
];

// 评分维度（不设快捷键，评分用 shortcut_binding 中的独立键位）
export const RATING_DIMENSION = {
  name: '评分', color: '#ef4444', sort_order: 99, is_multiselect: 0, is_rating: 1,
  tags: ['1星','2星','3星','4星','5星'],
};

// 应用级快捷键（存入 shortcut_binding 表）
// 主题标签默认不占快捷键，可在标签面板中为单个标签单独设置
export const DEFAULT_SHORTCUTS = {
  // 导航
  'nav.next':     'ArrowRight',
  'nav.prev':     'ArrowLeft',
  'nav.first':    'Home',
  'nav.last':     'End',
  // 查看器
  'viewer.zoomIn':  'Ctrl+=',
  'viewer.zoomOut': 'Ctrl+-',
  'viewer.zoomFit': 'Ctrl+0',
  'viewer.fullscreen': 'F',
  // 评分 — 数字键直接打分
  'tag.rate.1': '1',
  'tag.rate.2': '2',
  'tag.rate.3': '3',
  'tag.rate.4': '4',
  'tag.rate.5': '5',
  'tag.clearRating': '0',
  'tag.favorite': '`',
  // 应用
  'app.import':      'Ctrl+I',
  'app.deleteImage': 'Delete',
};
