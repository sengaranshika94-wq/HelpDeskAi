import jwt from "jsonwebtoken";

const protect = (req, res, next) => {
  // Token "Authorization: Bearer eyJhbGci..." header mein aata hai
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Login karein pehle" });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Token verify karo — agar invalid ya expired toh error throw hoga
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // User info request mein attach karo — saare routes use kar sakenge
    req.user = decoded;
    next(); // Aage badho
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Session expire ho gaya. Dobara login karein." });
    }
    res.status(401).json({ message: "Invalid token. Login karein." });
  }
};

export default protect;
