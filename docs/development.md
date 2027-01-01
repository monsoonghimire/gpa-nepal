# Development

GPA Nepal is a static site using browser-native JavaScript modules. The public site is hosted at https://gpa.monsoonghimire.com.np/.

## Local preview

From the repository root, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ locally. This loopback address is only for development and is not a public link. Stop the server with Ctrl+C. No external service or API key is required.

## Code organization

| Area | Responsibility |
| --- | --- |
| `app.mjs` | Calculator UI and interactions |
| `engine.mjs` | Grading and GPA calculations |
| `subjects.mjs` | Examination and subject templates |
| `view-model.mjs` | Calculator state and input handling |
| `report.mjs` | Local PDF report |
| `index.html`, `style.css` | Homepage and shared styles |
| `build_pages.py`, `build_guides.py` | Generate examination pages and student guides |
| `tests/`, `qa/` | Automated tests and release checks |

## Checks

Use Node.js 22+ and Python 3. Run `npm test` for unit tests and `npm run check:release` for static checks. After modifying generated page sources, run `npm run build:pages` and repeat the checks. The browser smoke test is configured in the GitHub Actions quality workflow.

Read [deployment and release policy](../DEPLOYMENT.md) before proposing production changes. Read [grading notes](../DATA-NOTES.md) before changing calculations or subject templates.
