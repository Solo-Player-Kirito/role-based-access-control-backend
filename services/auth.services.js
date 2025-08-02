const { authModel } = require("../models/auth.model");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

async function signUp({ name, email, phone, password, type, parentId }) {
  try {
    const existingUser = await authModel.findOne({ email });
    if (existingUser) {
      return { success: false, message: "Email already exists" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new authModel({
      name,
      email,
      phone,
      password: hashedPassword,
      type,
      parent: type === "admin" ? null : parentId,
    });

    await newUser.save();

    return {
      success: true,
      message: "User registered successfully",
      user: newUser,
    };
  } catch (error) {
    console.error("Signup error:", error);
    return { success: false, message: "Signup failed", error };
  }
}
async function signIn({ email, phone, password }) {
  try {
    const existingUser = await authModel.findOne({ email });

    if (!existingUser) {
      return { success: false, message: "Email does not exist" };
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      existingUser.password
    );

    if (!isPasswordCorrect) {
      return { success: false, message: "Invalid password" };
    }

    return {
      success: true,
      message: "Login successful",
      user: {
        _id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
        phone: existingUser.phone,
        type: existingUser.type,
        parent: existingUser.parent,
      },
    };
  } catch (error) {
    console.error("Sign-in error:", error);
    return { success: false, message: "Login failed", error };
  }
}
async function profiles(userid) {
  const user = await authModel.findById(userid);

  if (user.type === "admin") {
    const subAdmins = await authModel
      .find({ parent: user._id, type: "sub-admin" })
      .lean();

    const children = await Promise.all(
      subAdmins.map(async (sub) => {
        const users = await authModel
          .find({ parent: sub.parent, type: "user" })
          .lean();

        return {
          "sub-admin": {
            role: "sub-admin",
            name: sub.name,
            email: sub.email,
            children: users.map((user) => ({
              role: "user",
              email: user.email,
              name: user.name,
              phone: user.phone,
            })),
          },
        };
      })
    );

    return {
      role: "admin",
      name: user.name,
      phone: user.phone,
      email: user.email,
      children,
    };
  }

  if (user.type === "sub-admin") {
    const users = await authModel
      .find({ parent: user.parent, type: "user" })
      .lean();

    return {
      role: "sub-admin",
      children: users.map((user) => ({
        role: "user",
        name: user.name,
        email: user.email,
        phone: user.phone,
      })),
    };
  }

  return {
    role: "user",
    children: [],
  };
}
async function profile(userId) {
  const user = await authModel.findById(userId).lean();

  if (!user) {
    throw new Error("User not found");
  }

  const response = {
    role: user.type,
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    children: [],
  };

  if (user.type === "admin") {
    const subAdmins = await authModel
      .find({
        parent: user._id,
        type: "sub-admin",
      })
      .lean();

    response.children = await Promise.all(
      subAdmins.map(async (subAdmin) => {
        const users = await authModel
          .find({
            parent: subAdmin._id,
            type: "user",
          })
          .lean();

        return {
          "sub-admin": {
            ...subAdmin,
            children: users.map((user) => ({
              _id: user._id,
              role: user.type,
              name: user.name,
              email: user.email,
              phone: user.phone,
            })),
          },
        };
      })
    );
  } else if (user.type === "sub-admin") {
    const users = await authModel
      .find({
        parent: user._id,
        type: "user",
      })
      .lean();

    response.children = users.map((user) => ({
      _id: user._id,
      role: user.type,
      name: user.name,
      email: user.email,
      phone: user.phone,
    }));
  }

  return response;
}
async function userTypes() {
  const result = await authModel
    .find({
      type: { $in: ["admin", "sub-admin"] },
    })
    .select(["_id", "name", "type"]);
  return result;
}

module.exports = {
  signUp,
  signIn,
  profile,
  userTypes,
};
