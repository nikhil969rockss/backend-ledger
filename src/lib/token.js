import jwt from "jsonwebtoken";

export const createToken = (user, expiresIn = "3d") => {
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn,
  });

  return token;
};

export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
