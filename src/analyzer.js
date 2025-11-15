/**
 * Анализатор зависимостей пакетов
 */

import { RegistryClient } from './registry.js';
import { Visualizer } from './visualizer.js';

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

            // Визуализация
            await this.visualize();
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

        // Если запрошен порядок загрузки
        if (this.config.loadOrder) {
            this.printLoadOrder();
        }
    }

    /**
     * Вывод порядка загрузки зависимостей (топологическая сортировка)
     */
    printLoadOrder() {
        console.log(`\n=== Порядок загрузки зависимостей ===\n`);
        
        if (this.cycleDetected) {
            console.log('⚠ Внимание: из-за циклических зависимостей порядок загрузки может быть неполным\n');
        }

        // Топологическая сортировка
        const loadOrder = this.topologicalSort();
        
        console.log('Пакеты должны загружаться в следующем порядке:\n');
        
        loadOrder.forEach((pkg, index) => {
            const data = this.graph.get(pkg);
            console.log(`${index + 1}. ${pkg}@${data.version}`);
        });

        console.log(`\n=====================================\n`);
    }

    /**
     * Топологическая сортировка графа зависимостей
     * Возвращает порядок, в котором пакеты должны быть загружены
     */
    topologicalSort() {
        const inDegree = new Map();
        const adjList = new Map();
        
        // Инициализация
        for (const [pkg] of this.graph) {
            inDegree.set(pkg, 0);
            adjList.set(pkg, []);
        }

        // Построение графа и подсчет входящих ребер
        for (const [pkg, data] of this.graph) {
            for (const dep of Object.keys(data.dependencies)) {
                if (this.graph.has(dep)) {
                    adjList.get(dep).push(pkg);
                    inDegree.set(pkg, inDegree.get(pkg) + 1);
                }
            }
        }

        // Алгоритм Кана для топологической сортировки
        const queue = [];
        const result = [];

        // Добавляем все узлы без входящих ребер
        for (const [pkg, degree] of inDegree) {
            if (degree === 0) {
                queue.push(pkg);
            }
        }

        while (queue.length > 0) {
            const current = queue.shift();
            result.push(current);

            // Уменьшаем степень для всех соседей
            for (const neighbor of adjList.get(current)) {
                inDegree.set(neighbor, inDegree.get(neighbor) - 1);
                if (inDegree.get(neighbor) === 0) {
                    queue.push(neighbor);
                }
            }
        }

        // Если не все узлы обработаны, значит есть цикл
        if (result.length < this.graph.size) {
            // Добавляем оставшиеся узлы
            for (const [pkg] of this.graph) {
                if (!result.includes(pkg)) {
                    result.push(pkg);
                }
            }
        }

        return result;
    }

    /**
     * Визуализация графа
     */
    async visualize() {
        const visualizer = new Visualizer(this.graph, this.config);

        // ASCII-дерево
        if (this.config.asciiTree) {
            visualizer.printASCIITree();
        }

        // PlantUML и PNG
        if (this.graph.size > 0) {
            await visualizer.generatePNG();
        }
    }
}
