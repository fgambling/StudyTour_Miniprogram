# StudyTour Mini Program

WeChat Mini Program for the StudyTour platform, built with [uni-app](https://uniapp.dcloud.net.cn/) (Vue 3).

The actual project lives under [`StudyTour-miniprogram/`](./StudyTour-miniprogram).

## Tech Stack

- **uni-app** (Vue 3)
- **WeChat Mini Program** target (also supports H5)
- Custom navigation bar (`navigationStyle: custom`)
- Light blue minimalist theme (`#5B9CF6`)

## Features

- **Home page**: carousel of nearest 1–5 ongoing activities, latest activity list (excluding ended)
- **Activity**:
  - Activity detail with header image, time card, requirement, description
  - Join activity
- **Task**:
  - Three tabs: available / in progress / completed
  - Accept tasks matching the user's level
  - Submit proof (remark + up to 9 images) for in-progress tasks
  - View task detail in a bottom sheet
- **Profile (我的)**:
  - Edit avatar (WeChat avatar / album upload) and nickname
  - My scores: video / activity / mentor categories with history
  - My tasks: filterable list with detail modal
  - Wallet: balance card + withdrawal apply + history (newest first)
  - My activities: joined activity list
  - Settings: privacy policy / user agreement modals, deactivate, logout
- **Login / Register**: phone + password authentication

## Project Structure

```
StudyTour-miniprogram/
├── App.vue
├── main.js
├── manifest.json        # Mini program & build config
├── pages.json           # Routes, tabBar, navigation
├── uni.scss             # Global styles
├── pages/
│   ├── login/           # Login + register
│   ├── home/            # Homepage with carousel + activities
│   ├── task/            # Task tab (available / in progress / completed)
│   ├── activity-detail/ # Activity detail
│   └── profile/         # Profile + sub-pages
│       ├── index.vue
│       ├── scores/
│       ├── tasks/
│       ├── wallet/
│       ├── activities/
│       ├── settings/
│       └── public-content/
├── static/              # App icons, tabBar icons, default avatar
├── store/
└── utils/
    └── request.js       # Wrapped uni.request with auth and 401 redirect
```

## Getting Started

1. Open the project in **HBuilderX** or use the uni-app CLI.
2. Make sure the backend is running at `http://localhost:8080`.
3. Run to WeChat Mini Program — opens automatically in WeChat DevTools.
4. Or run to H5 for browser preview.

## Backend API Base URL

Configured in [`utils/request.js`](./StudyTour-miniprogram/utils/request.js):
```js
const BASE_URL = 'http://localhost:8080'
```

Adjust for deployment. In production, the WeChat mini program requires the backend to be served over HTTPS and the domain to be whitelisted in the WeChat console.

## Authentication

- Token stored in `uni.getStorageSync('token')`
- Auto-redirects to login page on `401` response
- Token expiration is 7 days (controlled by backend)

## License

Private project.
