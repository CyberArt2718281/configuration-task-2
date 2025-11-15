@echo off
chcp 65001 >nul
echo ========================================
echo ПОЛНАЯ ДЕМОНСТРАЦИЯ ВСЕХ ЭТАПОВ
echo ========================================
echo.
echo Инструмент визуализации графа зависимостей
echo Вариант №15
echo.
pause

echo.
echo ========================================
call demo-stage1.bat

echo.
echo ========================================
call demo-stage2.bat

echo.
echo ========================================
call demo-stage3.bat

echo.
echo ========================================
call demo-stage4.bat

echo.
echo ========================================
call demo-stage5.bat

echo.
echo ========================================
echo ВСЕ ЭТАПЫ ЗАВЕРШЕНЫ!
echo ========================================
echo.
echo Дополнительные материалы:
echo - README.md - основная документация
echo - EXAMPLES.md - примеры использования
echo - PROJECT_REPORT.md - отчет о проекте
echo - LOAD_ORDER_COMPARISON.md - сравнение порядка загрузки
echo - VISUALIZATION_COMPARISON.md - сравнение визуализации
echo.
pause
