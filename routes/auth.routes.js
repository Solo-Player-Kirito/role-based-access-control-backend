const express = require("express");
const router = express.Router();
const {
  signUp,
  signIn,
  profile,
  userTypes,
} = require("../controllers/auth.controller");
router.post("/signup", signUp);
router.post("/signIn", signIn);
router.get("/profile", profile);
router.get("/usertypes", userTypes);

module.exports = router;
