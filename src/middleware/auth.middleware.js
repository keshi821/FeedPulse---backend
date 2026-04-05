import jwt from "jsonwebtoken";

export const protectAdmin = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, error: "Unauthorized", message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "default_secret");
        if (decoded.role !== "admin") {
            return res.status(403).json({ success: false, error: "Forbidden", message: "Admin access required" });
        }
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ success: false, error: "Unauthorized", message: "Invalid token" });
    }
};
