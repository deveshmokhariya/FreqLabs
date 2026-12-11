const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');


function getCookieOptions(req) {
    const isHttps = Boolean(req.secure || req.headers["x-forwarded-proto"] === "https");
    return {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        maxAge: 7 * 24 * 60 * 60 * 1000,
    };
}

async function registerUser(req, res) {
    try {
        const { username, email, password, role = "user" } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Username, email, and password are required"
            });
        }

        const isUserAlreadyExists = await userModel.findOne({
            $or: [
                { username },
                { email }
            ]
        });

        if (isUserAlreadyExists) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hash = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            username,
            email,
            password: hash,
            role: role === "artist" ? "artist" : "user"
        });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.cookie("token", token, getCookieOptions(req));

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                likedMusics: user.likedMusics || []
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Registration failed" });
    }
}

async function loginUser(req, res) {
    try {
        const { username, email, identifier, password } = req.body;
        const lookup = identifier || email || username;

        if (!lookup || !password) {
            return res.status(400).json({
                message: "Email/username and password are required"
            });
        }

        const orConditions = [];
        if (username) orConditions.push({ username });
        if (email) orConditions.push({ email });
        if (identifier) {
            orConditions.push({ username: identifier }, { email: identifier });
        }

        const user = await userModel.findOne({ $or: orConditions });

        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid credentials"
            });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.cookie("token", token, getCookieOptions(req));

        res.status(200).json({
            message: "User logged in successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                likedMusics: user.likedMusics || []
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Login failed" });
    }
}

async function logoutUser(req, res) {
    const { maxAge: _maxAge, ...clearOpts } = getCookieOptions(req);
    res.clearCookie("token", clearOpts);

    res.status(200).json({
        message: "User logged out successfully"
    });
}

async function getMe(req, res) {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        res.status(200).json({
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                likedMusics: user.likedMusics || []
            }
        });
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired session" });
    }
}

module.exports = { registerUser, loginUser, logoutUser, getMe };