# Практична робота 10.2: Async/Await та робота з API

## Дисципліна

Основи програмування мовою JavaScript

## Тема

Async/Await та робота з API

## Варіант 2

Weather Dashboard

## Мета роботи

Навчитися використовувати `async/await` для асинхронного коду, працювати з реальними API, обробляти помилки та оптимізувати запити.

## Опис проєкту

У межах практичної роботи розроблено вебзастосунок **Weather Dashboard**.

Проєкт дозволяє:

- переглядати поточну погоду для вибраного міста;
- переглядати 5-денний прогноз;
- порівнювати погоду у 3–5 містах;
- використовувати геолокацію користувача;
- перемикати одиниці вимірювання між Celsius та Fahrenheit;
- кешувати результати запитів на 5 хвилин;
- бачити loading states, повідомлення про помилки та журнал HTTP-запитів.

Проєкт реалізовано на HTML, CSS та JavaScript без зовнішніх бібліотек.

## Використаний API

У роботі використано **OpenWeatherMap API**.

Використані endpoint-и:

```text
Current Weather:
https://api.openweathermap.org/data/2.5/weather

5 Day Forecast:
https://api.openweathermap.org/data/2.5/forecast
```

API key не зберігається у коді проєкту. Користувач вводить ключ у полі інтерфейсу, після чого він зберігається локально в `localStorage`.

## Основні можливості

### 1. Поточна погода

Додаток показує:

- місто та країну;
- температуру;
- опис погоди;
- іконку погоди;
- вологість;
- швидкість вітру;
- температуру “відчувається як”.

### 2. 5-денний прогноз

Прогноз завантажується через OpenWeatherMap Forecast API.

Дані групуються по днях, після чого для кожного дня відображається:

- дата;
- іконка погоди;
- середня температура;
- короткий опис погоди.

### 3. Порівняння міст

Користувач може ввести від 3 до 5 міст через кому.

Приклад:

```text
Kyiv,Lviv,Odesa,Kharkiv,Vinnytsia
```

Погода для міст завантажується паралельно через `Promise.all`.

```javascript
const results = await Promise.all(
    cities.map((city) => getWeatherByCity(city))
);
```

### 4. Геолокація

У додатку реалізовано визначення погоди за координатами користувача через:

```javascript
navigator.geolocation.getCurrentPosition()
```

Якщо геолокація недоступна або користувач не надав дозвіл, спрацьовує `try/catch` і виконується fallback на дефолтне місто.

### 5. Перемикання одиниць

У програмі реалізовано перемикання між:

- Celsius — `metric`;
- Fahrenheit — `imperial`.

Після зміни одиниць дані перезавантажуються з API.

### 6. Кешування

Результати API-запитів кешуються в `localStorage` на 5 хвилин.

```javascript
const CACHE_TTL = 5 * 60 * 1000;
```

Якщо дані ще актуальні, вони беруться з кешу без повторного HTTP-запиту.

### 7. Loading states

Під час завантаження даних відображається loading-блок зі spinner-ом.

Це покращує UX і показує користувачу, що запит виконується.

### 8. Error handling

Для обробки помилок використано `try/catch`.

Обробляються такі ситуації:

- неправильний або неактивний API key;
- місто не знайдено;
- перевищено ліміт запитів;
- помилка мережі;
- геолокація недоступна;
- некоректна відповідь API.

Приклад:

```javascript
try {
    const [weatherData, forecastData] = await Promise.all([
        getWeatherByCity(city),
        getForecastByCity(city)
    ]);

    renderCurrentWeather(weatherData);
    renderForecast(forecastData);
} catch (error) {
    showMessage(error.message);
}
```

## Реалізовані функції

### `fetchJson(url, type)`

Виконує HTTP-запит через `fetch`, перевіряє відповідь, обробляє помилки та кешує результат.

### `getWeatherByCity(city)`

Завантажує поточну погоду за назвою міста.

### `getForecastByCity(city)`

Завантажує 5-денний прогноз за назвою міста.

### `getWeatherByCoords(latitude, longitude)`

Завантажує поточну погоду за координатами користувача.

### `getForecastByCoords(latitude, longitude)`

Завантажує прогноз за координатами користувача.

### `loadCityWeather(city)`

Завантажує поточну погоду та прогноз для одного міста.

### `loadCitiesComparison()`

Паралельно завантажує погоду для кількох міст через `Promise.all`.

### `loadByGeolocation()`

Отримує координати користувача та завантажує погоду за геолокацією.

### `setUnits(newUnits)`

Перемикає одиниці вимірювання між Celsius та Fahrenheit.

## Валідація відповідей API

У проєкті реалізовано перевірку відповідей API.

Для поточної погоди перевіряється наявність:

- `name`;
- `sys`;
- `main`;
- `weather`.

Для прогнозу перевіряється наявність масиву:

```javascript
data.list
```

Якщо відповідь некоректна, генерується помилка.

## Структура проєкту

```text
js-async-api-variant2/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## Опис файлів

- `index.html` — структура сторінки та основні UI-блоки;
- `style.css` — адаптивне оформлення інтерфейсу;
- `script.js` — логіка роботи з API, async/await, кешування, геолокація та обробка помилок;
- `README.md` — опис проєкту та інструкція запуску.

## Використані технології

- HTML;
- CSS;
- JavaScript ES6+;
- Fetch API;
- async/await;
- try/catch;
- Promise.all;
- localStorage;
- OpenWeatherMap API;
- JSON;
- Geolocation API;
- Responsive design.

## Як запустити проєкт

1. Завантажити або склонувати репозиторій.
2. Відкрити файл `index.html` у браузері.
3. Зареєструватися на OpenWeatherMap та отримати безкоштовний API key.
4. Вставити API key у поле **OpenWeather API Key**.
5. Натиснути **Зберегти ключ**.
6. Завантажити погоду для потрібного міста.
7. Перевірити прогноз, порівняння міст, геолокацію та перемикання °C / °F.

## GitHub Repository

Посилання на репозиторій:

```text
https://github.com/vvivchar-bit/js-async-api-variant2
```

## Demo video

Посилання на демонстраційне відео:

```text
https://drive.google.com/file/d/1eXYZaAKDVyl0Aigy0NZTKrvabhTrwToj/view?usp=sharing
```

## Висновок

У практичній роботі було реалізовано Weather Dashboard з використанням `async/await`, `fetch`, `try/catch`, `Promise.all` та OpenWeatherMap API.

Додаток дозволяє отримувати поточну погоду, переглядати 5-денний прогноз, порівнювати погоду в кількох містах, використовувати геолокацію та перемикати одиниці вимірювання між Celsius і Fahrenheit.

Також було реалізовано кешування API-відповідей у `localStorage` на 5 хвилин, валідацію відповідей API, loading states, error handling в інтерфейсі та адаптивний дизайн.

Робота відповідає вимогам Варіанту 2 практичної роботи 10.2.