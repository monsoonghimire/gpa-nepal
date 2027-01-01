# GPA Nepal

An unofficial, browser-based GPA calculator for Nepal's BLE, SEE and NEB Class 12 examinations. Built by [Monsoon Ghimire](https://monsoonghimire.com.np/).

[Try GPA Nepal](https://gpa.monsoonghimire.com.np/)

[![GPA Nepal calculator with an example result](docs/images/calculator.webp)](https://gpa.monsoonghimire.com.np/)

## Features

- Calculate estimated GPA from marks or grades using exam-specific subject templates.
- Adjust subjects and component credits when needed.
- Download an unofficial PDF report.
- Works entirely in the browser; student entries are not sent to a server.
- Read [GPA calculation](https://gpa.monsoonghimire.com.np/guides/calculate-gpa/) and [grade sheet](https://gpa.monsoonghimire.com.np/guides/read-grade-sheet/) guides.

Results are estimates, not official examination records. See [grading sources and limitations](DATA-NOTES.md).

## Development

Built with HTML, CSS and JavaScript modules. No backend or runtime package dependencies.

```sh
git clone https://github.com/monsoonghimire/gpa-nepal.git
cd gpa-nepal
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the local preview at port 8000. With Node.js 22+ and Python 3 installed, run:

```sh
npm test
npm run check:release
```

For further details, see the [development guide](docs/development.md), [deployment guide](DEPLOYMENT.md), and [release history](docs/release-history.md).

