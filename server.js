
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader(
    "Access-Control-Allow-Origin",
    "https://shawik.onrender.com"
  );
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

// Backend health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Shawik Profile API is running."
  });
});

// TikTok profile lookup using Omar-Thing API
app.get("/api/profile", async (req, res) => {
  try {
    const username = String(req.query.username || "")
      .trim()
      .replace(/^@+/, "");

    if (!username) {
      return res.status(400).json({
        success: false,
        error: "Please enter a TikTok username."
      });
    }

    const apiKey = process.env.OMAR_THING_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        error: "Profile service is not configured."
      });
    }

    // Request profile from Omar-Thing
    const url = new URL(
      "https://dev.omar-thing.site/api/v1/profile"
    );

    url.searchParams.set("username", username);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-API-Key": apiKey
      }
    });

    const result = await response.json();

    // Check provider response
    if (!response.ok || result.status !== "success") {
      console.error("Omar-Thing lookup failed:", {
        status: response.status,
        message: result.message
      });

      return res.status(502).json({
        success: false,
        error: result.message || "TikTok profile lookup failed."
      });
    }

    // Actual profile information is inside data.user
    const profile = result.data?.user || {};

    // Get profile picture
    const avatar =
      profile.avatarLarger ||
      profile.avatarMedium ||
      profile.avatarThumb ||
      "";

    // Get username
    const foundUsername =
      profile.uniqueId ||
      username;

    // Get display name
    const nickname =
      profile.nickname ||
      "";

    // Ensure profile picture exists
    if (!avatar) {
      console.error("TikTok profile returned without an avatar.", {
        userFields: Object.keys(profile)
      });

      return res.status(502).json({
        success: false,
        error: "Profile picture was not returned."
      });
    }

    // Return only the information needed by the website
    return res.json({
      success: true,
      username: foundUsername,
      nickname,
      avatar
    });

  } catch (error) {
    console.error("Profile lookup error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Profile lookup is temporarily unavailable."
    });
  }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Shawik Profile API running on port ${PORT}`
  );
});
