/**
 * Анализатор зависимостей пакетов
 */

import { RegistryClient } from './registry.js';

export class DependencyAnalyzer {
    constructor(config) {
        this.config = config;
        this.graph = new Map();
        this.visited = new Set();
        this.processing = new Set(); // Для обнаружения циклов
        this.cycleDetected = false;
        this.registryClient = new RegistryClient(
            config.repositoryUrl, 
            config.testMode
        );
    }

    async analyze() {
        console.log(`\nЗапуск анализа пакета "${this.config.packageName}"...\n`);
        
        try {
            // Строим граф зависимостей с использованием BFS
            await this.buildDependencyGraph(
                this.config.packageName,
                this.config.version,
                0
            );

            // Выводим результаты
            this.printResults();
        } catch (error) {
            throw new Error(`Ошибка анализа: ${error.message}`);
        }
    }

    /**
     * Построение графа зависимостей с использованием BFS и рекурсии
     */
    async buildDependencyGraph(packageName, version, depth) {
        // Проверка максимальной глубины
        if (depth >= this.config.maxDepth) {
            return;
        }

        // Проверка фильтра
        if (this.config.filterSubstring && packageName.includes(this.config.filterSubstring)) {
            console.log(`[ФИЛЬТР] Пропуск пакета: ${packageName} (содержит "${this.config.filterSubstring}")`);
            return;
        }

        // Проверка на цикл
        if (this.processing.has(packageName)) {
            console.log(`[ЦИКЛ] Обнаружена циклическая зависимость: ${packageName}`);
            this.cycleDetected = true;
            return;
        }

        // Если уже обработан, пропускаем
        if (this.visited.has(packageName)) {
            return;
        }

        // Отмечаем как обрабатываемый
        this.processing.add(packageName);
        this.visited.add(packageName);

        try {
            // Получаем информацию о пакете
            const packageInfo = await this.registryClient.getPackageInfo(packageName, version);
            
            // Добавляем в граф
            this.graph.set(packageName, {
                version: packageInfo.version,
                dependencies: packageInfo.dependencies,
                depth: depth
            });

            // Рекурсивно обрабатываем зависимости (BFS)
            const dependencies = Object.entries(packageInfo.dependencies);
            
            for (const [depName, depVersion] of dependencies) {
                await this.buildDependencyGraph(depName, depVersion, depth + 1);
            }
        } catch (error) {
            console.log(`[ОШИБКА] Не удалось получить данные для ${packageName}: ${error.message}`);
        } finally {
            // Убираем из обрабатываемых
            this.processing.delete(packageName);
        }
    }

    /**
     * Вывод результатов анализа
     */
    printResults() {
        console.log(`\n=== Результаты анализа ===\n`);
        console.log(`Всего уникальных пакетов: ${this.graph.size}`);
        
        if (this.cycleDetected) {
            console.log(`⚠ Обнаружены циклические зависимости`);
        }

        console.log(`\nДерево зависимостей:\n`);
        
        // Сортируем по глубине для красивого вывода
        const sortedPackages = Array.from(this.graph.entries())
            .sort((a, b) => a[1].depth - b[1].depth);

        for (const [packageName, data] of sortedPackages) {
            const indent = '  '.repeat(data.depth);
            const depsCount = Object.keys(data.dependencies).length;
            const depsInfo = depsCount > 0 ? ` (${depsCount} зависимостей)` : '';
            console.log(`${indent}${packageName}@${data.version}${depsInfo}`);
        }

        console.log(`\n=========================\n`);
    }
}
