@echo off
chcp 65001 >nul
echo ========================================
echo ЭТАП 2: Сбор данных о зависимостях
echo ========================================
echo.
echo Демонстрация получения прямых зависимостей из npm registry
echo.

echo --- Пример 1: Пакет с зависимостями (express) ---
node src/index.js --package express --pkg-version 4.18.0
echo.
pause

echo --- Пример 2: Пакет без зависимостей (lodash) ---
node src/index.js --package lodash --pkg-version latest
echo.
pause

echo --- Пример 3: Пакет с несколькими зависимостями (axios) ---
node src/index.js --package axios --pkg-version 1.6.0
echo.
pause

echo --- Пример 4: Обработка ошибок - несуществующий пакет ---
node src/index.js --package nonexistent-package-xyz-12345
echo.
pause

echo.
echo ========================================
echo Этап 2 завершен!
echo ========================================
pause
