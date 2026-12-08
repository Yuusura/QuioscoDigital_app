const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware.js");
const {
  getUserState,
  getTheme,
  setTheme,
  toggleFavoriteNewspaper,
  saveNews,
  removeSavedNews,
  submitSuggestion,
} = require("../controllers/userData.controller.js");
const {
  markRead,
  getReadStatus,
  listReadNews,
} = require("../controllers/readNews.controller.js");
const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/profile.controller.js");

router.use(authMiddleware);

router.get("/state", getUserState);
router.get("/theme", getTheme);
router.put("/theme", setTheme);
router.post("/favorites/toggle", toggleFavoriteNewspaper);
router.post("/saved-news", saveNews);
router.delete("/saved-news", removeSavedNews);
router.post("/suggestions", submitSuggestion);
router.post("/read-news", markRead);
router.post("/read-news/status", getReadStatus);
router.get("/read-news", listReadNews);
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.put("/profile/password", changePassword);

module.exports = router;
