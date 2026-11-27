import { Information } from "../models/Information.js";

export const getData = async (req, res) => {
    try {

        const allInformation = await Information.findAll({
            order: [["createdAt", "DESC"]]
        })

        return res.status(200).json({ message: "Data fetched successfully", data: allInformation })


    } catch (e) {
        console.log("Server error in getData: ", e)
        return res.status(500).json({ error: "Server error" })
    }
}

export const deleteEntry = async (req, res) => {
    try {

        const { id } = req.params

        if (!id) {
            return res.status(400).json({ error: "This operation requires an id" })
        }

        const entryToDelete = await Information.findByPk(id)

        if (!entryToDelete) {
            return res.status(404).json({ error: "Entry not found in the database" })
        }

        await entryToDelete.destroy()

        return res.status(200).json({ message: "Entry successfully deleted" })

    } catch (e) {
        console.log("Server error in deleteEntry: ", e)
        return res.status(500).json({ error: "Server error" })
    }
}



export const addEntry = async (req, res) => {
    try {
        const rawTitle = req.body?.title;
        const rawAuthor = req.body?.author;
        const rawPageNumber = req.body?.pageNumber;
        const rawCountry = req.body?.country;
        const rawAvailable = req.body?.available;

        const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
        const author = typeof rawAuthor === "string" ? rawAuthor.trim() : "";
        const country = typeof rawCountry === "string" ? rawCountry.trim() : "";
        const pageNumber = Number(rawPageNumber);
        const available =
            rawAvailable === undefined || rawAvailable === null || rawAvailable === ""
                ? 0
                : normalizeAvailable(rawAvailable);

        if (!title) {
            return res.status(400).json({ error: "Title is required." });
        }

        if (!author) {
            return res.status(400).json({ error: "Author is required." });
        }

        if (!Number.isInteger(pageNumber) || pageNumber <= 0) {
            return res.status(400).json({ error: "pageNumber must be a positive integer." });
        }

        if (!country) {
            return res.status(400).json({ error: "Country is required." });
        }

        if (available === null) {
            return res.status(400).json({ error: "available must be 0 or 1." });
        }

        const newEntry = await Information.create({
            title,
            author,
            pageNumber,
            country,
            available,
        })

        if (!newEntry) {
            return res.status(500).json({ error: "Entry could not be created." });
        }

        return res.status(200).json({
            message: "Entry successfully created",
            data: newEntry,
        });


    } catch (e) {
        console.log("Server error in addEntry: ", e)
        return res.status(500).json({ error: "Server error" })
    }
}


export const modifyEntry = async (req, res) => {
  try {
    const numericId = Number(req.params.id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return res.status(400).json({ error: "A valid numeric id is required." });
    }

    const entry = await Information.findByPk(numericId);
    if (!entry) {
      return res.status(404).json({ error: "Entry not found in the database." });
    }

    const updates = {};

    if (req.body?.title !== undefined) {
      const title = String(req.body.title).trim();
      if (!title) {
        return res.status(400).json({ error: "Title cannot be empty." });
      }
      updates.title = title;
    }

    if (req.body?.author !== undefined) {
      const author = String(req.body.author).trim();
      if (!author || author.length < 2 || author.length > 100 || !AUTHOR_REGEX.test(author)) {
        return res.status(400).json({ error: "Author is invalid." });
      }
      updates.author = author;
    }

    if (req.body?.pageNumber !== undefined) {
      const pageNumber = Number(req.body.pageNumber);
      if (!Number.isInteger(pageNumber) || pageNumber <= 0) {
        return res.status(400).json({ error: "pageNumber must be a positive integer." });
      }
      updates.pageNumber = pageNumber;
    }

    if (req.body?.country !== undefined) {
      const country = String(req.body.country).trim();
      if (!country) {
        return res.status(400).json({ error: "Country cannot be empty." });
      }
      updates.country = country;
    }

    if (req.body?.available !== undefined) {
      const available = normalizeAvailable(req.body.available);
      if (available === null) {
        return res.status(400).json({ error: "available must be 0 or 1." });
      }
      updates.available = available;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No valid fields provided for update." });
    }

    await entry.update(updates);

    return res.status(200).json({
      message: "Entry successfully updated",
      data: entry,
    });
  } catch (e) {
    console.error("Server error in modifyEntry:", e);
    return res.status(500).json({ error: "Server error" });
  }
};

function normalizeAvailable(value) {
    if (value === 1 || value === "1" || value === true || value === "true") {
        return 1;
    }
    if (value === 0 || value === "0" || value === false || value === "false") {
        return 0;
    }
    return null;
}

const AUTHOR_REGEX = /^[\p{L} .'-]+$/u;