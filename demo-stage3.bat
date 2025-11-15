@echo off
chcp 65001 >nul
echo ========================================
echo ЭТАП 3: Построение графа зависимостей
echo ========================================
echo.
echo Демонстрация BFS, обработки циклов, фильтрации
echo.

echo --- Пример 1: Тестовый репозиторий (базовый граф) ---
node src/index.js -p A -t -r test-repo.json
echo.
pause

echo --- Пример 2: Циклические зависимости ---
node src/index.js -p A -t -r test-circular.json
echo.
pause

echo --- Пример 3: Фильтрация пакетов (исключить содержащие "test") ---
node src/index.js -p A -t -r test-filter.json -f test
echo.
pause

echo --- Пример 4: Ограничение глубины анализа (глубина 2) ---
node src/index.js -p A -t -r test-repo.json -d 2
echo.
pause

echo --- Пример 5: Реальный пакет с ограничением глубины ---
node src/index.js -p axios -V 1.6.0 -d 2
echo.
pause

echo.
echo ========================================
echo Этап 3 завершен!
echo ========================================
pause
