const mongoose = require("mongoose");

const authSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    email: { type: String, unique: true, requied: true },
    password: { type: String },
    phone: { type: String, default: "" },

    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "authentication",
      default: null,
    },

    type: {
      type: String,
      enum: ["admin", "sub-admin", "user"],
      default: "user",
    },
  },
  { timestamps: true }
);

const authModel = mongoose.model("authentication", authSchema);

module.exports = { authModel };
