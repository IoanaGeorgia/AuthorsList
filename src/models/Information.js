import { DataTypes } from "sequelize";
import { sequelise } from "../config/db.js";

export const Information = sequelise.define("Information",{
    title:{
        type:DataTypes.STRING,
        allowNull:false,
        required:true
    },
    author:{
        type:DataTypes.STRING,
        defaultValue: 'unknown'
    },
    pageNumber:{
        type:DataTypes.INTEGER,
        defaultValue:0,
    },
    country:{
        type:DataTypes.STRING,
        defaultValue:"Unknown"
    },
    available:{
        type:DataTypes.BOOLEAN,
        defaultValue:false
    }
})


await sequelise.authenticate()
await sequelise.sync()