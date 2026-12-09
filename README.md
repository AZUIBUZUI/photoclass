# PhotoClass — 审美样片分类管理工具
## 主包代码水平一般，这个时claude code + deepseekv4制作，功能没问题，欢迎各位大佬批评指正
文件夹里有截图，大家可以看一看
批量导入图片 → 快捷键打标签 → 建立审美参考库 → 📊 统计分析

[![Platform](https://img.shields.io/badge/platform-Windows-blue)](https://github.com)
[![Electron](https://img.shields.io/badge/Electron-33-007AFF)](https://www.electronjs.org/)
[![Version](https://img.shields.io/badge/version-1.3.0-34C759)]()

## ✨ 功能特点

- **批量导入**：支持文件夹递归导入、多文件选取、拖放导入，自动去重
- **主题标签**：按主题自由分类，标签可随时添加、改名、删除，常用标签可绑定快捷键
- **评分系统**：数字键 1-5 评分星星，支持收藏、没有评分/没有主题筛选
- **Lightroom 风格布局**：底部缩略图条横向滚动、右侧标签面板、可收起侧边栏最大化主图
- **大图浏览**：缩放平移、RGB 直方图、全屏模式、底部星级评分条
- **精确筛选**：按主题标签、指定星级/没有评分、收藏状态组合筛选
- **复制原图**：把当前筛选结果或选中图片的原图一键复制到指定文件夹
- **统计看板**：标签使用频率图表 + 评分分布图表 + 分类进度
- **多图对比**：2/4 张并排对比，预览图选择器，同步缩放平移
- **导出功能**：复制/移动文件、HTML 画册、CSV 数据表格
- **自定义扩展**：主题标签、快捷键均可自定义
- **iOS 风格 UI**：浅色主题、毛玻璃效果、SF Symbols 风格图标、柔和阴影

## 🎮 默认快捷键

| 分类 | 按键 | 功能 |
|------|------|------|
| 评分 | `1` `2` `3` `4` `5` | 1-5 星评分 |
| 评分 | `0` | 清除评分 |
| 收藏 | `` ` `` | 切换收藏 |
| 主题 | 自行设置 | 在右侧标签面板为常用主题标签绑定快捷键 |
| 导航 | `←` `→` | 上一张/下一张 |
| 查看 | `F` | 全屏 |
| 缩放 | `Ctrl+=` `Ctrl+-` `Ctrl+0` | 放大/缩小/还原 |
| 导入 | `Ctrl+I` | 导入图片 |
| 删除 | `Delete` | 移除当前图片 |

## 📦 安装方式

### 方式一：安装程序（推荐）

从 [Releases](../../releases) 下载 `PhotoClass Setup x.x.x.exe`，双击安装。

### 方式二：便携版

解压 `release/win-unpacked/` 文件夹，运行 `PhotoClass.exe`。

### 方式三：开发者运行

```bash
# 环境要求
Node.js 18+
npm 9+

# 克隆仓库
git clone https://github.com/<your-username>/photoclass.git
cd photoclass

# 安装依赖
npm install

# 开发模式（热重载）
npm run dev

# 打包
npm run package
```

## 🏗️ 技术架构

| 层级 | 技术 |
|------|------|
| 桌面框架 | Electron 33 |
| 前端 | React 18 + React Router + Recharts |
| 状态管理 | Zustand |
| 样式 | Tailwind CSS（浅色主题） |
| 数据库 | SQLite (better-sqlite3) |
| 图像处理 | Sharp |
| 构建工具 | electron-vite + electron-builder |

## 📁 项目结构

```
photoclass/
├── src/
│   ├── main/            # Electron 主进程
│   │   ├── ipc/         # IPC 通信处理
│   │   ├── db/          # 数据库定义 & 迁移
│   │   └── services/    # 导入/导出/图片处理
│   ├── preload/         # 预加载脚本
│   ├── renderer/        # 前端 UI
│   │   ├── pages/       # 页面：浏览/对比/统计/设置
│   │   ├── components/  # 组件：网格/标签/评分/过滤/查看器/通用
│   │   ├── stores/      # Zustand 状态
│   │   ├── hooks/       # 自定义 Hooks
│   │   └── features/    # 快捷键
│   └── shared/          # 共享常量 & 默认配置
├── resources/           # 安装包资源（图标等）
├── electron-builder.yml # 打包配置
├── muster.md            # AI 助手项目文档
└── CLAUDE.md            # Claude Code 项目技能文件
```

## 📝 更新日志

### v1.3.0 (2026-12-09)
- 🏷️ 分类体系改为单一「主题」维度，标签可自定义添加、改名、删除
- 🎯 主题标签支持单独绑定快捷键，鼠标点击即可打标签
- ⭐ 评分筛选升级为精确星级（1★~5★ 可多选）
- 🆕 新增「没有评分」「没有主题」筛选，二者可组合使用
- 📋 新增「复制原图」：一键把当前筛选结果或选中图片的原图复制到指定文件夹
- 🔄 打开旧项目时自动清理旧的构图/光影/情绪维度

### v1.2.0 (2026-06-19)
- 🎞️ 底部缩略图条（Filmstrip），类比 Lightroom 水平排列，滚轮滑动
- 🏷️ 标签面板移至右侧垂直布局，增大主图展示空间
- ⭐ 底部精简为星级评分条，评分/收藏触手可及
- 📂 左侧功能栏可收起（◀/▶），最大化主图视野
- 🎨 全新 PS 风格 "PC" 字母应用图标
- 🧹 移除 Allotment 左右分栏，布局更清爽

### v1.1.0 (2026-06-18)
- 🎨 全新 iOS 26 浅色主题 UI（毛玻璃、大圆角、柔和阴影）
- 📊 新增 RGB 直方图显示
- 🔗 缩略图与预览图联动定位
- ⚖ 对比界面升级：预览图选择器、同步缩放平移、更换/移除操作
- 🎯 SVG 图标系统替换 emoji
- 📄 新增 CLAUDE.md / muster.md 项目文档

### v1.0.0
- 初始版本：导入、分类、浏览、统计、导出

## 📄 License

MIT License
