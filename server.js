import express from 'express'
import { sequelise } from './src/config/db.js'
import informationRoutes from "./src/routes/InformationRoutes.js";

const app = express()

const PORT = 3000

app.use(express.json())
app.use(express.static("public"))

app.use("/api", informationRoutes);


// started function for the app
async function startApp(){
    try{
        await sequelise.authenticate()
        await sequelise.sync()

        app.listen(PORT, ()=>{
            console.log(`App started on port: http://localhost:${PORT}`)
        })

    }catch(e){
        console.log('Error starting the app: ', e)
        process.exit(1)
    }
}

startApp()