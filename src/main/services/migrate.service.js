// Upgrade project databases to the current theme-based tag schema
// Removes the legacy 构图/光影/情绪 dimensions and keeps only 主题 + 评分

import { DEFAULT_DIMENSIONS, RATING_DIMENSION, DEFAULT_SHORTCUTS } from '../../shared/tagDefaults.js';

const THEME_DIM = DEFAULT_DIMENSIONS[0];
// Names of dimensions to KEEP (all others will be removed)
const KEEP_DIMS = [THEME_DIM.name, RATING_DIMENSION.name];

export function upgradeProject(db) {
  const allDims = db.prepare('SELECT * FROM tag_dimension').all();
  const toRemove = allDims.filter(d => !KEEP_DIMS.includes(d.name));
  const existing = new Set(allDims.map(d => d.name));

  const transaction = db.transaction(() => {
    // Delete legacy dimensions (cascades to tags and image_tag)
    for (const dim of toRemove) {
      db.prepare('DELETE FROM tag_dimension WHERE id = ?').run(dim.id);
      console.log('[Migrate] Removed dimension:', dim.name);
    }

    // Ensure the theme dimension exists
    if (!existing.has(THEME_DIM.name)) {
      db.prepare(`
        INSERT INTO tag_dimension (name, color, sort_order, is_multiselect, is_rating)
        VALUES (?, ?, ?, ?, 0)
      `).run(THEME_DIM.name, THEME_DIM.color, THEME_DIM.sort_order, THEME_DIM.is_multiselect);
      console.log('[Migrate] Created dimension:', THEME_DIM.name);
    }

    // Rebuild shortcut_binding table
    db.prepare('DELETE FROM shortcut_binding').run();
    const insertShortcut = db.prepare(
      'INSERT OR REPLACE INTO shortcut_binding (action_id, key_combo, updated_at) VALUES (?, ?, datetime(\'now\'))'
    );
    for (const [actionId, keyCombo] of Object.entries(DEFAULT_SHORTCUTS)) {
      insertShortcut.run(actionId, keyCombo);
    }
  });

  transaction();
  return {
    removed: toRemove.map(d => d.name),
    kept: KEEP_DIMS.filter(d => existing.has(d)),
  };
}
