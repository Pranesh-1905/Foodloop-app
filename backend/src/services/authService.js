import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { generateToken } from "../utils/jwt.js";

const SALT_ROUNDS = 12;
const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

const normalizeEmail = (email) => email.trim().toLowerCase();

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const registerUser = async ({ name, email, phone, password, role }) => {
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = phone.trim();

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedEmail }, { phone: normalizedPhone }],
    },
    select: {
      email: true,
      phone: true,
    },
  });

  if (existingUser?.email === normalizedEmail) {
    throw new ApiError(409, "Email is already registered");
  }

  if (existingUser?.phone === normalizedPhone) {
    throw new ApiError(409, "Phone number is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      role,
    },
    select: USER_SELECT,
  });

  return {
    token: generateToken(user),
    user,
  };
};

export const loginUser = async ({ identifier, email, phone, password }) => {
  const loginIdentifier = (identifier || email || phone).trim();
  const normalizedIdentifier = loginIdentifier.toLowerCase();

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedIdentifier }, { phone: loginIdentifier }],
    },
  });

  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  const safeUser = sanitizeUser(user);

  return {
    token: generateToken(safeUser),
    user: safeUser,
  };
};

export const getUserProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: USER_SELECT,
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};

export const updateUserProfile = async (userId, { name, phone }) => {
  const updateData = {};
  
  if (name !== undefined && name !== null) {
    updateData.name = name.trim();
  }
  
  if (phone !== undefined && phone !== null) {
    const normalizedPhone = phone.trim();
    const existingPhone = await prisma.user.findFirst({
      where: {
        phone: normalizedPhone,
        NOT: {
          id: userId,
        },
      },
    });
    
    if (existingPhone) {
      throw new ApiError(409, "Phone number is already registered");
    }
    
    updateData.phone = normalizedPhone;
  }
  
  const user = await prisma.user.update({
    where: {
      id: userId,
    },
    data: updateData,
    select: USER_SELECT,
  });
  
  return user;
};
