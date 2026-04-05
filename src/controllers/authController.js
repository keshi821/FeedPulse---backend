import jwt from "jsonwebtoken";

export const login = (req, res) => {
    const { email, password } = req.body;

    if (email === "admin@test.com" && password === "123456") {
        const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET || "default_secret");
        return res.json({ success: true, data: { token } });
    }

    return res.status(401).json({ success: false, error: "Unauthorized", message: "Invalid credentials" });
};