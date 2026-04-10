# LPG Inspection Checklist (PWA Mobile App)

This is a **Progressive Web App (PWA)** version that you can install directly on your phone (Android / iPhone via browser).

---
## FEATURES
- Install like native app (Add to Home Screen)
- Works offline
- Multiple outlet tracking
- YES / NO checklist system
- Remarks per item
- Auto-save (localStorage)
- Export JSON data

---
## FILE STRUCTURE
You will need 3 files:
- index.html
- app.js
- manifest.json
- service-worker.js

---
# 1. index.html
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LPG Checklist</title>
  <link rel="manifest" href="manifest.json" />
</head>
<body>
  <div id="root"></div>
  <script src="app.js"></script>
</body>
</html>
```

---
# 2. app.js
```javascript
const TEMPLATE = {
  appliances: [
    "Appliance in good working order",
    "Free from corrosion/damage",
    "Ignition/thermostat working",
    "Hoses/pipes in good condition",
    "Leak test done (soapy water)",
    "Clean and grease-free",
    "No combustible materials nearby",
    "Hose clips in good condition"
  ],
  safety: [
    "Staff know emergency procedure",
    "Fire extinguisher available",
    "Staff trained for extinguisher",
    "Gas leak procedure posted",
    "Staff know gas leak response",
    "Safety signage displayed"
  ],
  pipeline: [
    "Gas detector working (mall)",
    "Ball valve OK (meter)",
    "Meter gauge working",
    "Pipe leak test done",
    "No corrosion on pipes",
    "Pipe markings OK",
    "Sensors/solenoid working",
    "Tenant detector working",
    "Kitchen valve OK"
  ]
};

let outlet = "";
let data = JSON.parse(localStorage.getItem("lpg") || "{}");

function save() {
  localStorage.setItem("lpg", JSON.stringify(data));
}

function update(section, idx, field, value) {
  if (!data[outlet]) data[outlet] = {};
  if (!data[outlet][section]) data[outlet][section] = {};
  if (!data[outlet][section][idx]) data[outlet][section][idx] = {};
  data[outlet][section][idx][field] = value;
  save();
}

function renderList(section, items) {
  return items.map((text, i) => `
    <div style="margin-bottom:10px">
      <div>${i+1}. ${text}</div>
      <label><input type="radio" name="${section+i}" onclick="update('${section}',${i},'status','YES')"> YES</label>
      <label><input type="radio" name="${section+i}" onclick="update('${section}',${i},'status','NO')"> NO</label>
      <input placeholder="remarks" oninput="update('${section}',${i},'remarks',this.value)" />
    </div>
  `).join('');
}

function render() {
  document.getElementById("root").innerHTML = `
    <h2>LPG Checklist</h2>
    <input placeholder="Outlet Name" value="${outlet}" 
      oninput="outlet=this.value;render()" />

    <h3>Appliances</h3>
    ${renderList("appliances", TEMPLATE.appliances)}

    <h3>Safety</h3>
    ${renderList("safety", TEMPLATE.safety)}

    <h3>Pipeline</h3>
    ${renderList("pipeline", TEMPLATE.pipeline)}

    <button onclick="download()">Export Data</button>
  `;
}

function download() {
  const blob = new Blob([JSON.stringify(data,null,2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lpg_checklist.json";
  a.click();
}

render();
```

---
# 3. manifest.json
```json
{
  "name": "LPG Checklist",
  "short_name": "LPG Check",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000",
  "icons": []
}
```

---
# 4. service-worker.js
```javascript
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open("lpg-cache").then(cache => {
      return cache.addAll(["/", "/index.html", "/app.js"]);
    })
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});
```

---
