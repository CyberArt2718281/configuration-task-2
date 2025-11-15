@echo off
chcp 65001 >nul
echo ========================================
echo ЭТАП 4: Порядок загрузки зависимостей
echo ========================================
echo.
echo Демонстрация топологической сортировки
echo.

echo --- Пример 1: Порядок загрузки для тестового репозитория ---
node src/index.js -p A -t -r test-repo.json -l
echo.
pause

echo --- Пример 2: Порядок загрузки с циклическими зависимостями ---
node src/index.js -p A -t -r test-circular.json -l
echo.
pause

echo --- Пример 3: Порядок загрузки для реального пакета (axios) ---
node src/index.js -p axios -V 1.6.0 -d 2 -l
echo.
pause

echo.
echo ========================================
echo Этап 4 завершен!
echo ========================================
echo.
echo Сравнение с npm можно увидеть в файле:
echo LOAD_ORDER_COMPARISON.md
echo.
pause
