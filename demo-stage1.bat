@echo off
chcp 65001 >nul
echo ========================================
echo ЭТАП 1: CLI-приложение с конфигурацией
echo ========================================
echo.
echo Демонстрация парсинга параметров и валидации
echo.

echo --- Пример 1: Базовый запуск ---
node src/index.js --package express
echo.
pause

echo --- Пример 2: Полный набор параметров ---
node src/index.js -p lodash -V 4.17.21 -o my-graph.png -a -d 3 -f test
echo.
pause

echo --- Пример 3: Обработка ошибок - отсутствие обязательного параметра ---
node src/index.js
echo.
pause

echo --- Пример 4: Обработка ошибок - недопустимая версия ---
node src/index.js --package express --pkg-version invalid_version
echo.
pause

echo --- Пример 5: Обработка ошибок - неизвестный аргумент ---
node src/index.js --package test --unknown-parameter value
echo.
pause

echo --- Пример 6: Справка ---
node src/index.js --help
echo.
pause

echo.
echo ========================================
echo Этап 1 завершен!
echo ========================================
pause
