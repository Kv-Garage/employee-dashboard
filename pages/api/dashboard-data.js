import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "dashboard.json");

export default function handler(req, res) {
  if (req.method === "GET") {
    const data = fs.readFileSync(filePath);
    res.status(200).json(JSON.parse(data));
  }

  if (req.method === "POST") {
    const newData = req.body;
    fs.writeFileSync(filePath, JSON.stringify(newData, null, 2));
    res.status(200).json({ message: "Saved successfully" });
  }
}
