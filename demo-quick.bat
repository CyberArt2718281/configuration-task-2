@echo off
chcp 65001 >nul
echo ========================================
echo БЫСТРАЯ ДЕМОНСТРАЦИЯ
echo ========================================
echo.
echo Демонстрация ключевых возможностей инструмента
echo.
pause

echo.
echo --- 1. Базовый анализ пакета ---
node src/index.js -p axios -V 1.6.0 -d 2
echo.
pause

echo.
echo --- 2. С ASCII-деревом ---
node src/index.js -p axios -V 1.6.0 -d 2 -a
echo.
pause

echo.
echo --- 3. С порядком загрузки ---
node src/index.js -p axios -V 1.6.0 -d 2 -a -l
echo.
pause

echo.
echo --- 4. Полный анализ с визуализацией ---
node src/index.js -p axios -V 1.6.0 -d 2 -a -l -o demo-quick.png
echo.
pause

echo.
echo --- 5. Тестовый репозиторий с циклами ---
node src/index.js -p A -t -r test-circular.json -a -l -o demo-circular.png
echo.
pause

echo.
echo ========================================
echo Демонстрация завершена!
echo ========================================
echo.
echo Для полной демонстрации запустите: demo-all.bat
echo Для отдельных этапов: demo-stage1.bat ... demo-stage5.bat
echo.
pause
