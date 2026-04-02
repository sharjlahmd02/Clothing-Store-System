import jwt from "jsonwebtoken";

/** =======================
 * OWNER AUTH MIDDLEWARE
 ==========================*/
const protectOwner = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, token missing",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "its_secret_key");

    if (decoded.role !== "owner") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // attach owner info if needed
    req.owner = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default protectOwner;
