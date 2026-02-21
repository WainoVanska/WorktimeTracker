import * as userRepository from "../repositories/userRepository.js";


const readAll = async (c) => {
  const users = await userRepository.findAllUsers();
  return c.json(users);
};

export { readAll };

