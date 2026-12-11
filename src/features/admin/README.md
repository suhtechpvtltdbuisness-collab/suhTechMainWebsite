# Admin Panel

URL: `/admin` (login: `/admin/login`)

## Folder structure

```
src/app/admin/                    ← routes only (thin files)
  layout.js                       providers + noindex metadata
  login/page.js
  (panel)/layout.js               sidebar + topbar + auth guard
  (panel)/page.js                 dashboard
  (panel)/<module>/page.js        <ResourcePage resource="<key>" />

src/features/admin/               ← all admin code
  config/navigation.js            sidebar menu
  config/resources/*.js           one file per module: columns, filters, form fields
  services/config.js              mock ↔ real API switch
  services/http.js                fetch wrapper (base URL + Bearer token)
  services/resource.service.js    generic CRUD used by every module
  services/auth.service.js        login / me / change password
  services/dashboard.service.js   dashboard numbers & charts
  services/settings.service.js    company/website settings
  mock/seed.js, mock/db.js        demo data (localStorage)
  components/ui/                  Button, Input, Badge, Modal, Drawer…
  components/data/                DataTable (table on desktop, cards on mobile), Pagination
  components/resource/            ResourcePage, ResourceForm, ResourceDetail
  components/dashboard/           KPI cards, charts, widgets
  components/layout/              Sidebar, Topbar, Ctrl+K menu
  context/                        AuthContext, ToastContext
  hooks/                          useResource (search, filter, sort, paging, CRUD)
```

## Mock mode → real API

By default everything runs on demo data stored in the browser
(login: `admin@suhtech.in` / `admin123`). To use the real backend, add this to `.env.local`:

```
NEXT_PUBLIC_ADMIN_USE_MOCK=false
NEXT_PUBLIC_ADMIN_API_URL=/api        # or https://api.yourdomain.com/api
```

Each module's `endpoint` is set in `config/resources/<module>.js`. The expected contract:

| Action | Request | Response |
|---|---|---|
| List   | `GET {endpoint}?search=&page=&limit=&sortBy=&order=&<filter>=` | `{ success, <items>: [...], total? }` |
| Get    | `GET {endpoint}/:id` | `{ success, <item>: {...} }` |
| Create | `POST {endpoint}` | `{ success, <item>: {...} }` |
| Update | `PUT {endpoint}/:id` | `{ success, <item>: {...} }` |
| Delete | `DELETE {endpoint}/:id` | `{ success }` |

The array/object key name doesn't matter: `http.js` picks it up automatically.
If the API doesn't return `total`, search, filtering and paging happen in the browser.
A `401` response logs the admin out.

Endpoints that the panel uses but the backend doesn't have yet:
`/services`, `/users`, `/settings`, `PUT /auth/me`.
`Contact` also needs `status`, `source` and `notes` fields for lead tracking.

## Adding a new module

1. Copy a file in `config/resources/` and change the fields.
2. Register it in `config/resources/index.js`.
3. Create `src/app/admin/(panel)/<path>/page.js` → `<ResourcePage resource="<key>" />`.
4. Add it to `config/navigation.js`.
