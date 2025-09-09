const express = require("express");
const path = require("path");

const app = express();
const PORT = 5000;

const OPEN_HOUR = 9; // inclusive
const CLOSE_HOUR = 17; // inclusive

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public"))); // serve assets first

function workingHours(req, res, next) {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  const isWeekday = day >= 1 && day <= 5;
  const isOpen = isWeekday && hour >= OPEN_HOUR && hour <= CLOSE_HOUR;

  if (isOpen) return next();

  function getNextOpenDate(base) {
    const d = new Date(base);
    if (isWeekday && hour < OPEN_HOUR) {
      d.setHours(OPEN_HOUR, 0, 0, 0);
      return d;
    }
    if (isWeekday && hour >= CLOSE_HOUR) {
      d.setDate(d.getDate() + 1);
    }
    while (d.getDay() === 0 || d.getDay() === 6) {
      d.setDate(d.getDate() + 1);
    }
    d.setHours(OPEN_HOUR, 0, 0, 0);
    return d;
  }

  const nextOpenDate = getNextOpenDate(now);
  const nextOpenString = nextOpenDate.toLocaleString();
  const isEarly = isWeekday && hour < OPEN_HOUR;

  return res.status(403).render("closed", {
    hour,
    day,
    nowString: now.toLocaleString(),
    schedule: "Monday - Friday, 09:00 to 17:00",
    nextOpenString,
    isEarly,
  });
}

// app.use(workingHours);

app.get("/", (req, res) => {
  res.render("index");
});

app.get("/services", (req, res) => {
  res.render("services");
});

app.get("/contact", (req, res) => {
  res.render("contact");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
