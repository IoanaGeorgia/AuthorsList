import { Sequelize } from "sequelize";

export const sequelise = new Sequelize({
    dialect:'sqlite',
    storage:'./app.db',
    logging:false
})