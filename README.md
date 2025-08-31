# Optoma Monorepo

這是一個基於原始 Optoma Account Management 項目的 monorepo 架構，可以容納兩個獨立的應用程序，同時共享資源。

> **📝 命名說明**: 
> - `OSC` 代表 **Optoma Solutions Center** - 解決方案中心
> - `OAM` 代表 **Optoma Account Management** - 帳戶管理系統

## 📁 項目結構

```
optoma-monorepo/
├── packages/                # 📦 所有應用和共享資源
│   ├── shared/              # 🔄 共享資源包
│   │   ├── components/      # UI 組件
│   │   ├── hooks/           # 自定義 Hooks
│   │   ├── store/           # Redux 狀態管理
│   │   ├── utils/           # 工具函數
│   │   ├── providers/       # Context Providers
│   │   ├── i18n/            # 國際化資源
│   │   ├── public/          # 靜態資源
│   │   └── style/           # 全局樣式
│   ├── OSC/                 # 🚀 Optoma Solutions Center (端口 3001)
│   │   ├── pages/           # OSC 頁面
│   │   ├── package.json
│   │   └── next.config.js
│   └── OAM/                 # 🚀 Optoma Account Management (端口 3002)
│       ├── pages/           # OAM 頁面
│       ├── package.json
│       └── next.config.js
├── scripts/                 # 📜 便捷腳本
│   ├── dev.sh              # 同時啟動兩個應用
│   ├── build-all.sh        # 構建所有應用
│   ├── fix-imports.sh      # 修復導入路徑
│   ├── cleanup.sh          # 清理重複文件
│   └── nginx/              # Nginx 部署配置

├── package.json             # 根配置文件
├── pnpm-workspace.yaml     # Workspace 配置
├── tsconfig.base.json       # TypeScript 基礎配置
├── README.md               # 項目文檔
└── MIGRATION_GUIDE.md      # 遷移指南
```

## 🚀 快速開始

### 安裝依賴

```bash
pnpm install
```

### 開發模式

```bash
# 啟動 OSC (端口 3001)
pnpm dev:OSC

# 啟動 OAM (端口 3002)
pnpm dev:OAM
```

### 構建

```bash
# 構建 OSC
pnpm build:OSC

# 構建 OAM
pnpm build:OAM

# 構建所有應用
pnpm build:all

# 清理重複的文件
pnpm cleanup

# 修復導入路徑（如果需要）  
pnpm fix-imports
```

### 生產模式

```bash
# 啟動 OSC 生產模式
pnpm start:OSC

# 啟動 OAM 生產模式
pnpm start:OAM
```

## 🧹 項目清理

我們已經自動清理了原始項目中的重複文件和目錄：

- **已移除**: 原始的 `components/`, `hooks/`, `store/` 等目錄（現在在 `packages/shared/` 中）
- **已移除**: 重複的配置文件（每個 app 都有自己的配置）
- **已整理**: 刪除了重複的部署腳本和臨時文件

## 🔧 使用共享資源

在應用中使用共享資源時，請使用以下導入方式：

```typescript
// 從共享包導入組件
import { HeaderBar, OAMButton } from '@optoma/shared/components';

// 從共享包導入 Hooks
import { useCheckAuth } from '@optoma/shared/hooks';

// 從共享包導入 Store
import { useSelector } from '@optoma/shared/store';

// 從共享包導入工具函數
import { amountWithCommas } from '@optoma/shared/utils';
```

## 📝 注意事項

1. **共享資源**: 所有靜態資源、組件、工具函數等都放在 `packages/shared` 中
2. **獨立開發**: 兩個應用可以獨立開發和部署
3. **端口設置**: OSC 使用端口 3001，OAM 使用端口 3002
4. **環境變數**: 環境變數文件位於根目錄，兩個應用共享

## 🛠 開發工具

- **TypeScript**: 完整的類型支持
- **ESLint**: 代碼質量檢查
- **Prettier**: 代碼格式化
- **Jest**: 單元測試
- **Next.js**: React 框架

## 📦 包管理

使用 pnpm workspace 進行包管理，確保依賴的正確安裝和版本控制。

## 🎯 最新命令快覽

```bash
# 同時啟動兩個應用
pnpm dev:both

# 分別啟動應用
pnpm dev:OSC   # Optoma Solutions Center - http://localhost:3001  
pnpm dev:OAM   # Optoma Account Management - http://localhost:3002

# 構建應用
pnpm build:OSC
pnpm build:OAM
pnpm build:all

# 生產模式
pnpm start:OSC
pnpm start:OAM
```

🎊 **更新完成**：
- `app1` → `OSC`（Optoma Solutions Center）
- `app2` → `OAM`（Optoma Account Management） 