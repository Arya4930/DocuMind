import cors from "cors";
import express, { type Request, type Response } from "express";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Test GET endpoint
app.get("/test", (_req: Request, res: Response) => {
  res.json({ ok: true, message: "DocuMind backend is running" });
});

// Receive and print inputted links
app.post("/links", (req: Request, res: Response) => {
  const body = req.body as
    | string[]
    | { urls?: unknown; links?: unknown }
    | undefined;

  const links = Array.isArray(body) ? body : (body?.urls ?? body?.links);

  if (!Array.isArray(links)) {
    res.status(400).json({
      error: "Expected an array of links in 'urls' or 'links'.",
    });
    return;
  }

  console.log("Received links:", links);
  res.json({ ok: true, count: links.length, links });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
