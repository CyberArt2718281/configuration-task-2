/**
 * Модуль визуализации графа зависимостей
 */

import { writeFileSync } from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class Visualizer {
    constructor(graph, config) {
        this.graph = graph;
        this.config = config;
    }

    /**
     * Генерация PlantUML кода для графа зависимостей
     */
    generatePlantUML() {
        let puml = '@startuml\n';
        puml += 'skinparam componentStyle rectangle\n';
        puml += 'skinparam component {\n';
        puml += '  BackgroundColor lightblue\n';
        puml += '  BorderColor black\n';
        puml += '  ArrowColor darkblue\n';
        puml += '}\n\n';

        // Добавляем компоненты (пакеты)
        for (const [packageName, data] of this.graph) {
            const label = `${packageName}\\n${data.version}`;
            puml += `component "${label}" as ${this.sanitizeId(packageName)}\n`;
        }

        puml += '\n';

        // Добавляем связи (зависимости)
        for (const [packageName, data] of this.graph) {
            for (const dep of Object.keys(data.dependencies)) {
                if (this.graph.has(dep)) {
                    puml += `${this.sanitizeId(packageName)} --> ${this.sanitizeId(dep)}\n`;
                }
            }
        }

        puml += '@enduml\n';
        return puml;
    }

    /**
     * Преобразование имени пакета в валидный PlantUML идентификатор
     */
    sanitizeId(name) {
        return name.replace(/[@\/\-\.]/g, '_');
    }

    /**
     * Сохранение PlantUML кода в файл
     */
    savePlantUML(filename) {
        const puml = this.generatePlantUML();
        const pumlFile = filename.replace('.png', '.puml');
        writeFileSync(pumlFile, puml, 'utf-8');
        return pumlFile;
    }

    /**
     * Генерация PNG изображения из PlantUML
     */
    async generatePNG() {
        const pumlFile = this.savePlantUML(this.config.outputImage);
        
        console.log(`\nСохранен PlantUML файл: ${pumlFile}`);

        // Пытаемся сгенерировать PNG через plantuml (если установлен)
        try {
            await execAsync(`plantuml "${pumlFile}"`);
            console.log(`Создано изображение: ${this.config.outputImage}`);
        } catch (error) {
            console.log('\n⚠ PlantUML не найден в системе.');
            console.log('Для генерации PNG изображения установите PlantUML:');
            console.log('  - Windows: choco install plantuml');
            console.log('  - Mac: brew install plantuml');
            console.log('  - Linux: apt-get install plantuml');
            console.log('\nИли используйте онлайн сервис: http://www.plantuml.com/plantuml/');
            console.log(`Загрузите файл: ${pumlFile}`);
        }
    }

    /**
     * Вывод зависимостей в виде ASCII-дерева
     */
    printASCIITree() {
        console.log('\n=== ASCII-дерево зависимостей ===\n');
        
        // Находим корневой пакет (с глубиной 0)
        let rootPackage = null;
        for (const [pkg, data] of this.graph) {
            if (data.depth === 0) {
                rootPackage = pkg;
                break;
            }
        }

        if (!rootPackage) {
            console.log('Корневой пакет не найден');
            return;
        }

        // Рекурсивно строим дерево
        this.printTreeNode(rootPackage, '', new Set());
        
        console.log('\n================================\n');
    }

    /**
     * Рекурсивная печать узла дерева
     */
    printTreeNode(packageName, prefix, visited) {
        const data = this.graph.get(packageName);
        
        if (!data) {
            return;
        }

        console.log(`${prefix}${packageName}@${data.version}`);
        
        // Предотвращаем бесконечную рекурсию при циклах
        if (visited.has(packageName)) {
            console.log(`${prefix}├── [циклическая зависимость]`);
            return;
        }
        
        visited.add(packageName);
        
        const dependencies = Object.keys(data.dependencies).filter(dep => this.graph.has(dep));
        const depCount = dependencies.length;
        
        dependencies.forEach((dep, index) => {
            const isLast = index === depCount - 1;
            const newPrefix = prefix + (isLast ? '└── ' : '├── ');
            const childPrefix = prefix + (isLast ? '    ' : '│   ');
            
            console.log(`${newPrefix}${dep}@${this.graph.get(dep).version}`);
            
            // Рекурсивно выводим зависимости следующего уровня
            const childDeps = Object.keys(this.graph.get(dep).dependencies)
                .filter(d => this.graph.has(d));
            
            if (childDeps.length > 0 && !visited.has(dep)) {
                const tempVisited = new Set(visited);
                tempVisited.add(dep);
                this.printSubTree(dep, childPrefix, tempVisited, 1);
            }
        });
        
        visited.delete(packageName);
    }

    /**
     * Печать поддерева
     */
    printSubTree(packageName, prefix, visited, level) {
        if (level > 10) return; // Ограничение глубины для безопасности
        
        const data = this.graph.get(packageName);
        if (!data) return;

        const dependencies = Object.keys(data.dependencies).filter(dep => this.graph.has(dep));
        const depCount = dependencies.length;
        
        dependencies.forEach((dep, index) => {
            const isLast = index === depCount - 1;
            const newPrefix = prefix + (isLast ? '└── ' : '├── ');
            const childPrefix = prefix + (isLast ? '    ' : '│   ');
            
            if (visited.has(dep)) {
                console.log(`${newPrefix}${dep}@${this.graph.get(dep).version} [цикл]`);
            } else {
                console.log(`${newPrefix}${dep}@${this.graph.get(dep).version}`);
                
                const tempVisited = new Set(visited);
                tempVisited.add(dep);
                this.printSubTree(dep, childPrefix, tempVisited, level + 1);
            }
        });
    }
}
