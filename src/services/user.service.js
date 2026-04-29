import userModel from "../models/user.model.js";

export const getUserByEmailOrID = async ({ id, email }, password = false) => {
  if (!id && !email)
    throw new Error("User ID or email is required to fetch user");

  return await userModel
    .findOne({
      $or: [{ _id: id }, { email: email?.toLowerCase() }],
    })
    .select(password ? "+password" : "-password");
};

export const getSystemUser = async (id) => {
  if (!id) throw new Error("User ID is required to fetch system user");
  return await userModel.findById(id).select("+systemUser");
};

export const createUser = async ({ email, name, password }) => {
  if (!email || !name || !password) {
    throw new Error("Email, name and password are required to create a user");
  }
  return await userModel.create({
    email,
    name,
    password,
  });
};
