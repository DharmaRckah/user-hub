import { DataTypes } from "sequelize";
export function defineUser(sequelize) {
  return sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING(120), allowNull: false },
      email: {
        type: DataTypes.STRING(180),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: { type: DataTypes.STRING, allowNull: true },
      profileImage: { type: DataTypes.STRING, allowNull: true },
      role: {
        type: DataTypes.ENUM("admin", "user"),
        allowNull: false,
        defaultValue: "user",
      },
      isEmailVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
      verificationToken: { type: DataTypes.STRING, allowNull: true },
      resetToken: { type: DataTypes.STRING, allowNull: true },
      resetTokenExpiresAt: { type: DataTypes.DATE, allowNull: true },
      googleId: { type: DataTypes.STRING, allowNull: true, unique: true },
    },
    { tableName: "users" },
  );
}
