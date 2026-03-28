import { sequelize } from "../config/db.js";
import { defineRefreshToken } from "./refreshToken.js";
import { defineUser } from "./user.js";

export const User = defineUser(sequelize);
export const RefreshToken = defineRefreshToken(sequelize);

User.hasMany(RefreshToken, {
  foreignKey: "userId",
  onDelete: "CASCADE",
});

RefreshToken.belongsTo(User, {
  foreignKey: "userId",
});
