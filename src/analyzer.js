/**
 * Анализатор зависимостей пакетов
 */

import { RegistryClient } from './registry.js';

export class DependencyAnalyzer {
    constructor(config) {
        this.config = config;
        this.graph = new Map();
        this.visited = new Set();
        this.registryClient = new RegistryClient(config.repositoryUrl);
    }

    async analyze() {
        console.log(`\nЗапуск анализа пакета "${this.config.packageName}"...\n`);
        
        try {
            // Получаем информацию о пакете
            const packageInfo = await this.registryClient.getPackageInfo(
                this.config.packageName,
                this.config.version
            );

            console.log(`Пакет: ${packageInfo.name}`);
            console.log(`Версия: ${packageInfo.version}`);
            console.log(`\nПрямые зависимости:\n`);

            const dependencies = packageInfo.dependencies;
            
            if (Object.keys(dependencies).length === 0) {
                console.log('(нет зависимостей)');
            } else {
                for (const [depName, depVersion] of Object.entries(dependencies)) {
                    console.log(`  ${depName}: ${depVersion}`);
                }
                console.log(`\nВсего прямых зависимостей: ${Object.keys(dependencies).length}`);
            }
        } catch (error) {
            throw new Error(`Ошибка анализа: ${error.message}`);
        }
    }
}
