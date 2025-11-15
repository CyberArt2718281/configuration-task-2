#!/usr/bin/env node

import { parseArguments } from './cli.js';
import { DependencyAnalyzer } from './analyzer.js';

async function main() {
    try {
        // Парсим аргументы командной строки
        const config = parseArguments(process.argv.slice(2));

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
