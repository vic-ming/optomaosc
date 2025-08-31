#!/bin/bash

echo "🧹 Cleaning up unnecessary files and directories..."
echo ""

# 創建備份目錄（以防需要恢復）
echo "📦 Creating backup..."
mkdir -p .backup
cp -r components hooks store utils providers i18n public style location pages .backup/ 2>/dev/null || true

echo "🗑️  Removing duplicate directories (now in packages/shared)..."

# 移除已經移動到 packages/shared 的目錄
directories_to_remove=(
    "components"
    "hooks" 
    "store"
    "utils"
    "providers"
    "i18n"
    "public"
    "style"
    "location"
    "pages"
    "__tests__"
    "__mocks__"
    "desktop"
    "nginx"
    ".storybook"
)

for dir in "${directories_to_remove[@]}"; do
    if [ -d "$dir" ]; then
        echo "  ❌ Removing $dir/"
        rm -rf "$dir"
    fi
done

echo ""
echo "🗑️  Removing duplicate configuration files..."

# 移除重複的配置文件
files_to_remove=(
    "next.config.js"
    "jest.config.js"
    "jest.setup.js"
    "next-env.d.ts"
    "module.d.ts"
    "react-google-recaptcha.d.ts"
    "middleware.ts"
    "yarn.lock"
    "robots.txt"
    "ecosystem.config.example.js"
    "appspec.yml"
    ".prettierrc.js"
    ".prettierignore"
    ".eslintrc.js"
    ".eslintignore"
    "optomaoam.zip"
    "upload.sh"
    ".DS_Store"
)

for file in "${files_to_remove[@]}"; do
    if [ -f "$file" ]; then
        echo "  ❌ Removing $file"
        rm -f "$file"
    fi
done

echo ""
echo "✅ Cleanup completed!"
echo ""
echo "📋 Summary:"
echo "  • Removed duplicate directories (moved to packages/shared)"
echo "  • Removed duplicate configuration files (each app has its own)"
echo "  • Created backup in .backup/ directory"
echo ""
echo "🚀 Your monorepo is now clean and ready to use!" 