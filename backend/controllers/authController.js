import jwt from "jsonwebtoken";

/**===============
 * OWNER LOGIN
 =================*/
const ownerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success:  false,
        message: "Email and password are required",
      });
    }

    // verify owner credentials from env
    if (
      email !== process.env.OWNER_EMAIL ||
      password !== process.env.OWNER_PASSWORD
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid owner credentials",
      });
    }

    // generate token
    const token = jwt.sign(
      { role: "owner" },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Owner logged in successfully",
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export { ownerLogin };


