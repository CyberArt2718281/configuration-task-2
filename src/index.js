#!/usr/bin/env node

import { parseArguments } from './cli.js';
import { DependencyAnalyzer } from './analyzer.js';

async function main() {
    try {
        // Парсим аргументы командной строки
        const config = parseArguments(process.argv.slice(2));
        
        // Этап 1: Выводим все параметры конфигурации
        console.log('=== Параметры конфигурации ===');
        console.log(`Имя пакета: ${config.packageName}`);
        console.log(`URL репозитория: ${config.repositoryUrl}`);
        console.log(`Режим тестового репозитория: ${config.testMode}`);
        console.log(`Версия пакета: ${config.version}`);
        console.log(`Файл изображения графа: ${config.outputImage}`);
        console.log(`Режим ASCII-дерева: ${config.asciiTree}`);
        console.log(`Максимальная глубина: ${config.maxDepth}`);
        console.log(`Подстрока для фильтрации: ${config.filterSubstring || '(не задана)'}`);
        console.log('==============================\n');

        // Создаем анализатор зависимостей
        const analyzer = new DependencyAnalyzer(config);
        
        // Запускаем анализ
        await analyzer.analyze();
        
    } catch (error) {
        console.error(`Ошибка: ${error.message}`);
        process.exit(1);
    }
}

main();
