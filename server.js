const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ success: true, message: "Shawik Profile API is running." });
});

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
    console.log("OMAR RESPONSE STRUCTURE:", {
  status: result.status,
  dataKeys: Object.keys(result.data || {}),
  profileKeys: Object.keys(result.data?.profile || {})
});

    if (!response.ok || result.status !== "success") {
      return res.status(502).json({
        success: false,
        error: result.message || "TikTok profile lookup failed."
      });
    }

    const profile = result.data?.profile || result.data || {};

    const avatar = profile.avatar ||
      profile.avatar_url ||
      profile.avatar_thumb ||
      "";

    const foundUsername =
      profile.username ||
      profile.unique_id ||
      username;

    const nickname =
      profile.nickname ||
      profile.display_name ||
      profile.name ||
      "";

    if (!avatar) {
      return res.status(502).json({
        success: false,
        error: "Profile picture was not returned."
      });
    }

    res.json({
      success: true,
      username: foundUsername,
      nickname,
      avatar
    });

  } catch (error) {
    console.error("Profile lookup error:", error.message);

    res.status(500).json({
      success: false,
      error: "Profile lookup is temporarily unavailable."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Shawik Profile API running on port ${PORT}`);
});
