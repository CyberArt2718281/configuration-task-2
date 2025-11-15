/**
 * Парсер аргументов командной строки
 */

export function parseArguments(args) {
    const config = {
        packageName: null,
        repositoryUrl: 'https://registry.npmjs.org',
        testMode: false,
        version: 'latest',
        outputImage: 'graph.png',
        asciiTree: false,
        maxDepth: Infinity,
        filterSubstring: null,
        loadOrder: false
    };

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        const nextArg = args[i + 1];

        switch (arg) {
            case '--package':
            case '-p':
                if (!nextArg || nextArg.startsWith('--')) {
                    throw new Error('Не указано имя пакета после --package');
                }
                if (!/^[@a-z0-9\-_.\/]+$/i.test(nextArg)) {
                    throw new Error(`Недопустимое имя пакета: ${nextArg}`);
                }
                config.packageName = nextArg;
                i++;
                break;

            case '--repo':
            case '-r':
                if (!nextArg || nextArg.startsWith('--')) {
                    throw new Error('Не указан URL репозитория или путь к файлу после --repo');
                }
                config.repositoryUrl = nextArg;
                i++;
                break;

            case '--test-mode':
            case '-t':
                config.testMode = true;
                break;

            case '--pkg-version':
            case '-V':
                if (!nextArg || nextArg.startsWith('--')) {
                    throw new Error('Не указана версия пакета после --pkg-version');
                }
                if (!/^(\d+\.\d+\.\d+|latest|\^[\d.]+|~[\d.]+|\*|[\d.x]+)$/i.test(nextArg)) {
                    throw new Error(`Недопустимый формат версии: ${nextArg}`);
                }
                config.version = nextArg;
                i++;
                break;

            case '--output':
            case '-o':
                if (!nextArg || nextArg.startsWith('--')) {
                    throw new Error('Не указано имя файла после --output');
                }
                if (!nextArg.endsWith('.png')) {
                    throw new Error('Файл должен иметь расширение .png');
                }
                config.outputImage = nextArg;
                i++;
                break;

            case '--ascii':
            case '-a':
                config.asciiTree = true;
                break;

            case '--depth':
            case '-d':
                if (!nextArg || nextArg.startsWith('--')) {
                    throw new Error('Не указана максимальная глубина после --depth');
                }
                const depth = parseInt(nextArg, 10);
                if (isNaN(depth) || depth < 1) {
                    throw new Error(`Недопустимое значение глубины: ${nextArg}. Должно быть положительное число.`);
                }
                config.maxDepth = depth;
                i++;
                break;

            case '--filter':
            case '-f':
                if (!nextArg || nextArg.startsWith('--')) {
                    throw new Error('Не указана подстрока для фильтрации после --filter');
                }
                config.filterSubstring = nextArg;
                i++;
                break;

            case '--load-order':
            case '-l':
                config.loadOrder = true;
                break;

            case '--help':
            case '-h':
                printHelp();
                process.exit(0);
                break;

            default:
                throw new Error(`Неизвестный аргумент: ${arg}`);
        }
    }

    // Валидация обязательных параметров
    if (!config.packageName) {
        throw new Error('Не указан обязательный параметр --package');
    }

    return config;
}

function printHelp() {
    console.log(`
Инструмент визуализации графа зависимостей npm-пакетов

Использование:
  node src/index.js [опции]

Опции:
  -p, --package <name>         Имя анализируемого пакета (обязательно)
  -r, --repo <url>             URL репозитория или путь к тестовому файлу
                               (по умолчанию: https://registry.npmjs.org)
  -t, --test-mode              Режим работы с тестовым репозиторием
  -V, --pkg-version <version>  Версия пакета (по умолчанию: latest)
  -o, --output <file>          Имя выходного PNG-файла (по умолчанию: graph.png)
  -a, --ascii                  Режим вывода ASCII-дерева зависимостей
  -d, --depth <number>         Максимальная глубина анализа (по умолчанию: бесконечность)
  -f, --filter <substring>     Подстрока для фильтрации пакетов
  -l, --load-order             Вывести порядок загрузки зависимостей
  -h, --help                   Показать эту справку

Примеры:
  node src/index.js --package express --pkg-version 4.18.0
  node src/index.js -p lodash -V latest -a -d 2
  node src/index.js -p react -t -r test-repo.json
  node src/index.js --package axios --depth 3 --filter test
    `);
}
