@echo off
chcp 65001 >nul
echo ========================================
echo ЭТАП 5: Визуализация графа
echo ========================================
echo.
echo Демонстрация PlantUML, ASCII-дерева, PNG
echo.

echo --- Пример 1: ASCII-дерево для тестового репозитория ---
node src/index.js -p A -t -r test-repo.json -a -o test-stage5-1.png
echo.
pause

echo --- Пример 2: ASCII-дерево с циклическими зависимостями ---
node src/index.js -p A -t -r test-circular.json -a -o test-stage5-2.png
echo.
pause

echo --- Пример 3: Визуализация lodash (нет зависимостей) ---
node src/index.js -p lodash -V latest -a -o test-stage5-3.png
echo.
pause

echo --- Пример 4: Визуализация axios (средняя сложность) ---
node src/index.js -p axios -V 1.6.0 -d 2 -a -o test-stage5-4.png
echo.
pause

echo --- Пример 5: Визуализация express (высокая сложность) ---
node src/index.js -p express -V 4.18.0 -d 2 -a -o test-stage5-5.png
echo.
pause

echo.
echo ========================================
echo Этап 5 завершен!
echo ========================================
echo.
echo Созданные файлы:
echo - test-stage5-*.puml (PlantUML диаграммы)
echo - test-stage5-*.png (PNG изображения, если установлен PlantUML)
echo.
echo PlantUML файлы можно открыть на:
echo http://www.plantuml.com/plantuml/
echo.
echo Сравнение с npm инструментами в файле:
echo VISUALIZATION_COMPARISON.md
echo.
pause
