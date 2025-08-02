const {
  signIn,
  signUp,
  profile,
  userTypes,
} = require("../services/auth.services");

module.exports = {
  signUp: async (req, res) => {
    try {
      const { name, email, phone, password, type, parentId } = req.body;
      if (!email || !password || !type) {
        return res.status(400).send("missing required fields");
      }
      const result = await signUp({
        name,
        email,
        phone,
        password,
        type,
        parentId,
      });
      return res.status(200).json(result);
    } catch (err) {
      console.log("error occured while signup: ", err.message);
      return res.status(500).send("internal_server_error");
    }
  },
  signIn: async (req, res) => {
    try {
      const { email, phone, password } = req.body;
      if (!email || !password) {
        return res.status(400).send("missing required fields");
      }
      const result = await signIn({ email, phone, password });
      return res.status(200).json(result);
    } catch (err) {
      console.log("error occured while signIn: ", err.message);
      return res.status(500).send("internal_server_error");
    }
  },
  profile: async (req, res) => {
    try {
      const { id } = req.query;
      const result = await profile(id);
      return res.status(200).json(result);
    } catch (err) {
      console.log("error occured while signIn: ", err.message);
      return res.status(500).send("internal_server_error");
    }
  },
  userTypes: async (req, res) => {
    try {
      const result = await userTypes();
      return res.status(200).json(result);
    } catch (err) {
      console.log("error occured while signIn: ", err.message);
      return res.status(500).send("internal_server_error");
    }
  },
};
