# Что в холодильнике?

React Native (Expo) приложение: подбор рецептов по продуктам, которые есть дома.

## Запуск

    npm install
    npx expo start

Нажмите **a** для Android, **i** для iOS, **w** для веба.
Если PowerShell блокирует скрипты, используйте `npx.cmd expo start`.

## Структура

    api/            recipesApi.js — асинхронный подбор рецептов с имитацией сети
    assets/         иконки и сплэш
    components/     UI-Kit: PrimaryButton, AppInput, AppCard, StatusBadge,
                    AppModal, AppBottomSheet, Screen, States, IngredientChip,
                    RecipeCard, Row
    constants/      colors.js (токены), theme.js (типографика, сетка, тени),
                    catalog.js (продукты, рецепты, хелперы)
    navigation/     MainTabNavigator.jsx (6 табов), RootNavigator.js (стек)
    screens/        Start, Login, Register, Home, Search, Fridge, Favorites,
                    RecipeDetail, Profile, Settings, UIKit
    store/          fridgeStore.js — Context + useReducer
    App.js          провайдеры и NavigationContainer
    index.js        registerRootComponent

## Возможности

- Онбординг, вход и регистрация с валидацией полей
- Каталог продуктов с поиском, отделами и множественным выбором
- Подбор рецептов по выбранным продуктам, бейджи «ВСЁ ДОМА / НЕ ХВАТАЕТ N»
- Избранное, заметки в шторках со свайпом вниз, смена имени профиля
- Галерея UI-Kit со всеми вариантами и состояниями компонентов
- Состояния Skeleton / Empty / Error и тумблер имитации ошибки сети
