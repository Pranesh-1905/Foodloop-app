import {
  getUserProfile,
  loginUser,
  registerUser,
  updateUserProfile,
} from "../services/authService.js";

export const getAuthStatus = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Auth routes are ready",
  });
};

export const signup = async (req, res) => {
  const result = await registerUser(req.body);

  res.status(201).json({
    success: true,
    message: "Signup successful",
    data: result,
  });
};

export const login = async (req, res) => {
  const result = await loginUser(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};

export const getProfile = async (req, res) => {
  const user = await getUserProfile(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      user,
    },
  });
};

export const updateProfile = async (req, res) => {
  const user = await updateUserProfile(req.user.id, req.body);

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: {
      user,
    },
  });
};
