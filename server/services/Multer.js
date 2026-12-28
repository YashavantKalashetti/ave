const multer  = require('multer')
const path = require("path");
const fs = require('fs');

const uploadDir = path.join(require('os').tmpdir(), 'ave-uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
      const fileName = `${Date.now()}-${file.originalname}`;
      cb(null,fileName)
    }
})

const upload = multer({ storage: storage })

module.exports = upload
