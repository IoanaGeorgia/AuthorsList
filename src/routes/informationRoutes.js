import { Router } from "express";
import { addEntry, deleteEntry, getData, modifyEntry } from "../controllers/InformationController.js";

const router = Router()

router.get("/getData", getData )

router.delete("/delete/:id", deleteEntry)

router.post("/addEntry", addEntry)

router.patch("/modifyEntry/:id", modifyEntry)

export default router;