#!/bin/bash

echo "🔧 Fixing import paths in all applications..."
echo ""

# Function to fix imports in a directory
fix_imports() {
    local app_dir=$1
    local app_name=$2
    
    echo "📂 Fixing imports in $app_name..."
    
    # Fix component imports (all levels)
    find "$app_dir" -name "*.tsx" -o -name "*.ts" | xargs sed -i '' \
        -e "s|from '\.\./\.\./\.\./components|from '@optoma/shared/components|g" \
        -e "s|from \"\.\./\.\./\.\./components|from \"@optoma/shared/components|g" \
        -e "s|from '\.\./\.\./components|from '@optoma/shared/components|g" \
        -e "s|from \"\.\./\.\./components|from \"@optoma/shared/components|g" \
        -e "s|from '\.\./components|from '@optoma/shared/components|g" \
        -e "s|from \"\.\./components|from \"@optoma/shared/components|g"
    
    # Fix hooks imports (all levels)
    find "$app_dir" -name "*.tsx" -o -name "*.ts" | xargs sed -i '' \
        -e "s|from '\.\./\.\./\.\./hooks|from '@optoma/shared/hooks|g" \
        -e "s|from \"\.\./\.\./\.\./hooks|from \"@optoma/shared/hooks|g" \
        -e "s|from '\.\./\.\./hooks|from '@optoma/shared/hooks|g" \
        -e "s|from \"\.\./\.\./hooks|from \"@optoma/shared/hooks|g" \
        -e "s|from '\.\./hooks|from '@optoma/shared/hooks|g" \
        -e "s|from \"\.\./hooks|from \"@optoma/shared/hooks|g"
    
    # Fix store imports (all levels)
    find "$app_dir" -name "*.tsx" -o -name "*.ts" | xargs sed -i '' \
        -e "s|from '\.\./\.\./\.\./store|from '@optoma/shared/store|g" \
        -e "s|from \"\.\./\.\./\.\./store|from \"@optoma/shared/store|g" \
        -e "s|from '\.\./\.\./store|from '@optoma/shared/store|g" \
        -e "s|from \"\.\./\.\./store|from \"@optoma/shared/store|g" \
        -e "s|from '\.\./store|from '@optoma/shared/store|g" \
        -e "s|from \"\.\./store|from \"@optoma/shared/store|g"
    
    # Fix utils imports (all levels)
    find "$app_dir" -name "*.tsx" -o -name "*.ts" | xargs sed -i '' \
        -e "s|from '\.\./\.\./\.\./utils|from '@optoma/shared/utils|g" \
        -e "s|from \"\.\./\.\./\.\./utils|from \"@optoma/shared/utils|g" \
        -e "s|from '\.\./\.\./utils|from '@optoma/shared/utils|g" \
        -e "s|from \"\.\./\.\./utils|from \"@optoma/shared/utils|g" \
        -e "s|from '\.\./utils|from '@optoma/shared/utils|g" \
        -e "s|from \"\.\./utils|from \"@optoma/shared/utils|g"
    
    # Fix providers imports (all levels)
    find "$app_dir" -name "*.tsx" -o -name "*.ts" | xargs sed -i '' \
        -e "s|from '\.\./\.\./\.\./providers|from '@optoma/shared/providers|g" \
        -e "s|from \"\.\./\.\./\.\./providers|from \"@optoma/shared/providers|g" \
        -e "s|from '\.\./\.\./providers|from '@optoma/shared/providers|g" \
        -e "s|from \"\.\./\.\./providers|from \"@optoma/shared/providers|g" \
        -e "s|from '\.\./providers|from '@optoma/shared/providers|g" \
        -e "s|from \"\.\./providers|from \"@optoma/shared/providers|g"
    
    # Fix i18n imports (all levels)
    find "$app_dir" -name "*.tsx" -o -name "*.ts" | xargs sed -i '' \
        -e "s|from '\.\./\.\./\.\./i18n|from '@optoma/shared/i18n|g" \
        -e "s|from \"\.\./\.\./\.\./i18n|from \"@optoma/shared/i18n|g" \
        -e "s|from '\.\./\.\./i18n|from '@optoma/shared/i18n|g" \
        -e "s|from \"\.\./\.\./i18n|from \"@optoma/shared/i18n|g" \
        -e "s|from '\.\./i18n|from '@optoma/shared/i18n|g" \
        -e "s|from \"\.\./i18n|from \"@optoma/shared/i18n|g"
    
    echo "✅ $app_name imports fixed"
}

# Fix imports in both applications
fix_imports "packages/OSC" "OSC"
fix_imports "packages/OAM" "OAM"

echo ""
echo "🎉 All import paths have been updated to use @optoma/shared!" 