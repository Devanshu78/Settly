import { Users } from "../model/userSchema.js";
import jwt from "jsonwebtoken";

const generateTokens = async (id) => {
  try {
    const user = await Users.findById({ _id: id });
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    console.log(error.message);
    return;
  }
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!email || !name || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const existedUser = await Users.findOne({ email });
    if (existedUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const userDetails = await Users.create({
      email,
      name,
      password,
      role,
    });

    const createdUser = await Users.findById(userDetails._id).select(
      "-password"
    );
    if (!createdUser) {
      return res
        .status(500)
        .json({ message: "Something went wrong while registering" });
    }

    return res.status(201).json({
      data: createdUser,
      message: "User registered successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existedUser = await Users.findOne({ email });
    if (!existedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isPasswordMatched = await existedUser.comparePassword(password);
    if (!isPasswordMatched) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const { accessToken, refreshToken } = await generateTokens(existedUser._id);
    const accessOption = {
      httpOnly: true,
      secure: false,
      samSite: "lax",
      maxAge: eval(process.env.ACCESS_TOKEN_EXPIRY) * 1000,
    };
    const refreshOption = {
      httpOnly: true,
      secure: false,
      samSite: "lax",
      maxAge: eval(process.env.REFRESH_TOKEN_EXPIRY) * 1000,
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, accessOption)
      .cookie("refreshToken", refreshToken, refreshOption)
      .json({
        data: existedUser,
        message: "Login Success",
        accessToken,
        refreshToken,
      });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const users = await Users.findById({ _id: id }).select("-password");
    return res.status(200).json({ data: users, message: "Success" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const logoutUser = async (req, res) => {
  try {
    const { id } = req.params;
    const update = await Users.updateOne(
      { _id: id },
      { $set: { refreshToken: null } }
    );
    if (!update) {
      return res.status(500).json({ message: "Something went wrong" });
    }
    const option = {
      httpOnly: true,
      secure: false,
    };
    return res
      .status(200)
      .clearCookie("accessToken", option)
      .clearCookie("refreshToken", option)
      .json({ message: "Logout Success" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
};

const generateAccessToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ message: "No token found" });
    }
    const isVerified = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await Student.findById(isVerified?._id);
    if (!user) {
      res.status(401).json({ msg: "User validation failed" });
    }
    const accessToken = await user.generateAccessToken();
    const accessOption = {
      httpOnly: true,
      secure: false,
      maxAge: eval(process.env.ACCESS_TOKEN_EXPIRY) * 1000,
    };
    return res
      .status(200)
      .cookie("accessToken", accessToken, accessOption)
      .json({ accessToken });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
};

export { registerUser, loginUser, getUser, logoutUser, generateAccessToken };
