const signatures = {
  png: "89504e470d0a1a0a", jpg: "ffd8ff", jpeg: "ffd8ff", pdf: "25504446",
};

export function attachment(req, res, next) {
  const file = req.body.attachment;
  if (!file) return next();
  const name = typeof file.name === "string" ? file.name : "";
  const ext = name.split(".").pop().toLowerCase();
  const data = typeof file.data === "string" ? file.data : "";
  const bytes = Buffer.from(data, "base64");
  const signature = Object.hasOwn(signatures, ext) ? signatures[ext] : null;
  const valid = signature ? bytes.subarray(0, 8).toString("hex").startsWith(signature)
    : ext === "txt" && !bytes.includes(0);
  if (!valid || bytes.length === 0 || bytes.length > 2 * 1024 * 1024 ||
      bytes.toString("base64") !== data || name.length > 150 || /[\\/]/.test(name)) {
    return res.status(400).json({ message: "Choose a PNG, JPG, PDF or TXT file up to 2 MB." });
  }
  req.file = { name, data };
  next();
}
