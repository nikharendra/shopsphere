
import multer from "multer";

// Keep uploaded files in memory, not on the server's disk
const storage = multer.memoryStorage();

// Accept image files only
const fileFilter = (req, file, callback) => {
    if (file.mimetype.startsWith("image/")) {
        callback(null, true);
    } else {
        callback(new Error("Only image files are allowed"), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // Maximum 5 MB
    }
});

export default upload;
