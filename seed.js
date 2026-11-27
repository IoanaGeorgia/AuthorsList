import { Information } from "./src/models/Information.js";
import { sequelise } from "./src/config/db.js";

// run this to populate the database with the first 200 entries

const authors=["Catheryne wilson", "Mogol J. Erricson", "Anahile Mary Jackson", "Pepper Marigold", "Rosaline Anastasya"]

const countries=["France", "China", "Australia", "United Kingdom", "Italy", "Spain", "Mongolia"]

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function populateDatabase(recordsNumber){

    const records = []

    for (let i = 1; i <= recordsNumber; i++){
        records.push({
            title:`Beautiful title -${authors[i % authors.length]}`,
            author: authors[i % authors.length],
            pageNumber: randomInt(10, 1000),
            country: countries[i % countries.length],
            available: Math.round(Math.random())
        })
    }

    return records;
}


async function seed(){

    try{
        await sequelise.authenticate()
        await sequelise.sync()

        const records = populateDatabase(200)
        await Information.bulkCreate(records, {validate:true})
    }catch(e){
        console.log("An error has occured at running seeds: ", e)
    }finally{
        await sequelise.close()
    }

}

seed()