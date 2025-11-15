# Примеры использования инструмента

## Базовое использование

### Анализ пакета с параметрами по умолчанию

```bash
node src/index.js --package express
```

### Анализ конкретной версии

```bash
node src/index.js -p axios -V 1.6.0
```

## Ограничение глубины

### Только прямые зависимости (глубина 1)

```bash
node src/index.js -p express -V 4.18.0 -d 1
```

### Анализ с глубиной 2

```bash
node src/index.js -p axios -V 1.6.0 -d 2
```

## ASCII-дерево

### Вывод зависимостей в виде дерева

```bash
node src/index.js -p lodash -a
```

### Комбинация: дерево + ограничение глубины

```bash
node src/index.js -p express -V 4.18.0 -d 2 -a
```

## Фильтрация пакетов

### Исключить пакеты содержащие "test"

```bash
node src/index.js -p A -t -r test-filter.json -f test
```

## Порядок загрузки

### Показать порядок загрузки зависимостей

```bash
node src/index.js -p axios -V 1.6.0 -d 2 -l
```

### Полный анализ с порядком загрузки

```bash
node src/index.js -p express -V 4.18.0 -d 2 -a -l
```

## Визуализация

### Генерация PlantUML и попытка создания PNG

```bash
node src/index.js -p axios -V 1.6.0 -o my-graph.png
```

### Комплексный анализ с визуализацией

```bash
node src/index.js -p express -V 4.18.0 -d 2 -a -o express-deps.png
```

## Тестовый режим

### Использование тестового репозитория

```bash
node src/index.js -p A -t -r test-repo.json
```

### Тестовый репозиторий с ASCII-деревом

```bash
node src/index.js -p A -t -r test-repo.json -a
```

### Тестирование циклических зависимостей

```bash
node src/index.js -p A -t -r test-circular.json -a
```

### Тестовый режим с фильтром

```bash
node src/index.js -p A -t -r test-filter.json -f test -a
```

## Комплексные примеры

### Полный анализ пакета

```bash
node src/index.js -p axios -V 1.6.0 -d 3 -a -l -o axios-full.png
```

Выполняет:

- Анализ axios версии 1.6.0
- Глубина до 3 уровней
- Вывод ASCII-дерева
- Вывод порядка загрузки
- Генерация PlantUML и PNG

### Анализ с фильтрацией

```bash
node src/index.js -p A -t -r test-filter.json -d 5 -f test -a -l
```

Выполняет:

- Тестовый режим
- Исключение пакетов с "test"
- ASCII-дерево
- Порядок загрузки

## Реальные примеры

### 1. Lodash (пакет без зависимостей)

```bash
node src/index.js -p lodash -V latest -a -o lodash-deps.png
```

**Результат:**

- 1 пакет (сам lodash)
- Нет зависимостей
- Простая визуализация

### 2. Axios (умеренное количество зависимостей)

```bash
node src/index.js -p axios -V 1.6.0 -d 2 -a -l -o axios-deps.png
```

**Результат:**

- 4 пакета (axios + 3 зависимости)
- Прямые зависимости: form-data, proxy-from-env, follow-redirects
- Порядок загрузки от листьев к корню

### 3. Express (сложное дерево зависимостей)

```bash
node src/index.js -p express -V 4.18.0 -d 2 -a -o express-deps.png
```

**Результат:**

- 32 пакета
- 31 прямая зависимость
- Множество транзитивных зависимостей
- Сложная визуализация дерева

## Обработка ошибок

### Несуществующий пакет

```bash
node src/index.js -p nonexistent-package-12345
```

**Результат:** Ошибка "Пакет не найден"

### Недопустимая версия

```bash
node src/index.js -p express -V invalid_version
```

**Результат:** Ошибка "Недопустимый формат версии"

### Отсутствие обязательных параметров

```bash
node src/index.js
```

**Результат:** Ошибка "Не указан обязательный параметр --package"

## Справка

### Показать все доступные опции

```bash
node src/index.js --help
```

## Советы по использованию

1. **Для больших пакетов используйте ограничение глубины:**

   ```bash
   node src/index.js -p react -d 2
   ```

2. **Для фильтрации dev/test зависимостей:**

   ```bash
   node src/index.js -p my-package -f test -f dev
   ```

3. **Для быстрого просмотра структуры:**

   ```bash
   node src/index.js -p package-name -a
   ```

4. **Для анализа порядка загрузки:**

   ```bash
   node src/index.js -p package-name -l
   ```

5. **Для создания документации:**
   ```bash
   node src/index.js -p package-name -d 3 -o docs/dependencies.png
   ```

## PlantUML диаграммы

Сгенерированные .puml файлы можно использовать:

1. **Онлайн:** http://www.plantuml.com/plantuml/
2. **VS Code:** Установите расширение PlantUML
3. **Локально:** Установите PlantUML CLI
   - Windows: `choco install plantuml`
   - Mac: `brew install plantuml`
   - Linux: `apt-get install plantuml`

## Экспорт результатов

### Сохранение ASCII-дерева в файл

```bash
node src/index.js -p express -d 2 -a > dependencies.txt
```

### Использование PlantUML файлов в документации

```markdown
![Зависимости](graph.png)
```

Или в README.md:

```markdown
## Граф зависимостей

\`\`\`plantuml
@startuml
... содержимое .puml файла ...
@enduml
\`\`\`
```
