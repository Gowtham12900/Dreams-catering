const db = require('./db');

async function cleanUp() {
  try {
    const [rows] = await db.execute('SELECT id, title, image_url FROM anbu_thanam');
    console.log('Current records:');
    console.log(rows);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
cleanUp();
