const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const TINDER6_API = "https://tinder6.com/getUser.php";
const MAX_QUERIES = 3;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function signRequest(username, timestamp) {
  return crypto.createHash("md5").update(`asd94${username}${timestamp}`).digest("hex");
}

function translateStatus(zt, accountStatus) {
  const map = {
    "账号活号，正常匹配": "Active account — matching normally",
    "账号正常": "Account normal",
    "封禁的账号": "Banned account — cannot match",
    "限流": "Rate limited — reduced visibility",
    "死号": "Dead account — no longer active",
    "官方用户名不存在或死号": "Username not found or account inactive"
  };

  if (zt && map[zt]) return map[zt];
  if (zt && /[\u4e00-\u9fff]/.test(zt)) {
    if (accountStatus === "normal") return "Active account — matching normally";
    if (accountStatus === "banned") return "Banned or limited — cannot match";
    return "Account status detected";
  }
  return zt || "";
}

function mapApiResponse(username, data) {
  if (!data || !data.birthDate) {
    return {
      username,
      exists: false,
      accountStatus: "not_found",
      name: "",
      age: null,
      birthDate: "",
      regDate: "",
      photos: [],
      statusText: data?.zt || ""
    };
  }

  let accountStatus = "unknown";
  if (data.accountOk) {
    accountStatus = "normal";
  } else if (data.alive) {
    accountStatus = "banned";
  }

  return {
    username,
    exists: Boolean(data.alive),
    accountStatus,
    name: data.name || "",
    age: data.age != null ? Number(data.age) || data.age : null,
    birthDate: data.birthDate || "",
    regDate: data.regtime || "",
    photos: Array.isArray(data.photos) ? data.photos : [],
    statusText: translateStatus(data.zt, accountStatus)
  };
}

async function fetchFromTinder6(username) {
  const timestamp = Date.now();
  const sign = signRequest(username, timestamp);
  const url = `${TINDER6_API}?user=${encodeURIComponent(username)}&t=${timestamp}&sign=${sign}`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    }
  });

  const text = await response.text();
  if (!text.trim().startsWith("{")) {
    throw new Error(text.includes("非法访问") ? "API rejected request" : "Invalid API response");
  }

  return JSON.parse(text);
}

async function checkUserWithRetries(username) {
  let lastResult = null;

  for (let i = 0; i < MAX_QUERIES; i++) {
    const data = await fetchFromTinder6(username);
    const mapped = mapApiResponse(username, data);
    lastResult = mapped;

    if (mapped.exists && mapped.accountStatus === "normal") {
      return mapped;
    }

    if (i === MAX_QUERIES - 1) {
      return mapped;
    }
  }

  return lastResult;
}

app.get("/api/check-user", async (req, res) => {
  const username = (req.query.username || "").trim();
  if (!username) {
    return res.status(400).json({ message: "username is required" });
  }

  try {
    const result = await checkUserWithRetries(username);
    return res.json(result);
  } catch (error) {
    console.error("API error:", error.message);
    return res.status(502).json({ message: "Check failed, please try again." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Using live API: ${TINDER6_API}`);
});
