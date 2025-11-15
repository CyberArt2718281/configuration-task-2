/**
 * Модуль для получения данных о пакетах из npm registry
 */

import https from 'https';
import http from 'http';
import { URL } from 'url';
import { readFileSync } from 'fs';

export class RegistryClient {
    constructor(registryUrl, testMode = false) {
        this.registryUrl = registryUrl;
        this.testMode = testMode;
        this.testData = null;
        
        if (testMode) {
            try {
                const data = readFileSync(registryUrl, 'utf-8');
                this.testData = JSON.parse(data);
            } catch (error) {
                throw new Error(`Не удалось загрузить тестовый репозиторий: ${error.message}`);
            }
        }
    }

    /**
     * Получить информацию о пакете из npm registry или тестового репозитория
     */
    async getPackageInfo(packageName, version = 'latest') {
        if (this.testMode) {
            return this.getTestPackageInfo(packageName, version);
        }
        
        const url = `${this.registryUrl}/${packageName}`;
        
        try {
            const data = await this.fetchJson(url);
            
            // Определяем конкретную версию
            const resolvedVersion = this.resolveVersion(data, version);
            
            if (!resolvedVersion) {
                throw new Error(`Версия ${version} не найдена для пакета ${packageName}`);
            }

            const versionData = data.versions[resolvedVersion];
            
            if (!versionData) {
                throw new Error(`Данные для версии ${resolvedVersion} пакета ${packageName} не найдены`);
            }

            return {
                name: packageName,
                version: resolvedVersion,
                dependencies: versionData.dependencies || {}
            };
        } catch (error) {
            throw new Error(`Не удалось получить информацию о пакете ${packageName}: ${error.message}`);
        }
    }

    /**
     * Получить информацию о пакете из тестового репозитория
     */
    getTestPackageInfo(packageName, version = 'latest') {
        if (!this.testData[packageName]) {
            throw new Error(`Пакет ${packageName} не найден в тестовом репозитории`);
        }

        const packageData = this.testData[packageName];
        
        return {
            name: packageName,
            version: packageData.version,
            dependencies: packageData.dependencies || {}
        };
    }

    /**
     * Разрешить версию пакета (latest, ^, ~, etc.)
     */
    resolveVersion(packageData, versionSpec) {
        if (versionSpec === 'latest') {
            return packageData['dist-tags']?.latest;
        }

        // Если указана конкретная версия
        if (packageData.versions[versionSpec]) {
            return versionSpec;
        }

        // Для простоты, если версия с ^ или ~, берем latest
        // В реальной реализации нужен semver
        if (versionSpec.startsWith('^') || versionSpec.startsWith('~') || versionSpec === '*') {
            return packageData['dist-tags']?.latest;
        }

        // Попробуем найти версию, которая начинается с указанного паттерна
        const versions = Object.keys(packageData.versions);
        const cleanSpec = versionSpec.replace(/[\^~*]/g, '');
        
        for (const v of versions.reverse()) {
            if (v.startsWith(cleanSpec)) {
                return v;
            }
        }

        return null;
    }

    /**
     * Выполнить HTTP GET запрос и распарсить JSON
     */
    fetchJson(url) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;

            const options = {
                hostname: urlObj.hostname,
                port: urlObj.port,
                path: urlObj.pathname + urlObj.search,
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'dependency-graph-visualizer'
                }
            };

            const req = protocol.request(options, (res) => {
                let data = '';

                res.on('data', (chunk) => {
                    data += chunk;
                });

                res.on('end', () => {
                    if (res.statusCode === 200) {
                        try {
                            resolve(JSON.parse(data));
                        } catch (error) {
                            reject(new Error(`Ошибка парсинга JSON: ${error.message}`));
                        }
                    } else if (res.statusCode === 404) {
                        reject(new Error('Пакет не найден'));
                    } else {
                        reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
                    }
                });
            });

            req.on('error', (error) => {
                reject(new Error(`Сетевая ошибка: ${error.message}`));
            });

            req.setTimeout(30000, () => {
                req.destroy();
                reject(new Error('Превышено время ожидания запроса'));
            });

            req.end();
        });
    }
}
