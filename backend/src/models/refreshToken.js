import { DataTypes } from "sequelize";

export function defineRefreshToken(sequelize) {
  return sequelize.define(
    "RefreshToken",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      token: { type: DataTypes.STRING(512), allowNull: false, unique: true },
      expiresAt: { type: DataTypes.DATE, allowNull: false }
    },
    { tableName: "refresh_tokens" }
  );
}
